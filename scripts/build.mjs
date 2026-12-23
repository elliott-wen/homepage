// Build the site into _site/ (production), or run a live-reloading dev server.
//
//   npm run build   bundle + minify the Preact app, pre-render every page to HTML
//   npm run dev     serve on http://127.0.0.1:8000/, rebuilding when src/, css/ or content/ change
//
// Output (production):
//   _site/index.html               home page, pre-rendered
//   _site/blog/<slug>.html         one pre-rendered page per post (for search engines and links)
//   _site/app/*.js, *.css          the app, split into hashed chunks (each post body is its own chunk)
//   _site/404.html, assets/, .nojekyll

import { readFile, writeFile, mkdir, rm, cp, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';
import { minify as minifyHtml } from 'html-minifier-terser';
import { CONTENT_DIR, loadContent, formatDate } from './content.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DEV = process.argv.includes('--dev');
const OUT = path.join(ROOT, DEV ? '.dev' : '_site'); // dev output is kept apart from the deployable build

// ---------- Content as virtual modules ----------
// "virtual:content" -> site, profile, publications, post list (with excerpts), post loaders
// "virtual:post/<slug>" -> that post's HTML (loaded on demand, so it becomes its own chunk)
const contentPlugin = {
  name: 'content',
  setup(build) {
    build.onResolve({ filter: /^virtual:/ }, (args) => ({ path: args.path, namespace: 'content' }));
    build.onLoad({ filter: /.*/, namespace: 'content' }, async (args) => {
      const { site, profile, publications, posts } = await loadContent({ showHidden: DEV });
      const watchDirs = [CONTENT_DIR, path.join(CONTENT_DIR, 'blog'), path.join(CONTENT_DIR, 'publications')];
      const watchFiles = [
        ...['site.json', 'profile.json'].map((f) => path.join(CONTENT_DIR, f)),
        ...publications.map((p) => path.join(CONTENT_DIR, 'publications', `${p.year}.json`)),
        ...posts.map((p) => path.join(CONTENT_DIR, 'blog', `${p.slug}.md`)),
      ];
      if (args.path === 'virtual:content') {
        const list = posts.map(({ html, ...p }) => ({ ...p, dateShort: formatDate(p.date, 'short'), dateLong: formatDate(p.date, 'long') }));
        const loaders = posts.map((p) => `${JSON.stringify(p.slug)}: () => import(${JSON.stringify('virtual:post/' + p.slug)})`).join(',\n');
        return {
          contents: [
            `export const site = ${JSON.stringify(site)};`,
            `export const profile = ${JSON.stringify(profile)};`,
            `export const publications = ${JSON.stringify(publications)};`,
            `export const posts = ${JSON.stringify(list)};`,
            `export const loaders = {\n${loaders}\n};`,
          ].join('\n'),
          loader: 'js', watchDirs, watchFiles,
        };
      }
      const slug = args.path.replace('virtual:post/', '');
      const post = posts.find((p) => p.slug === slug);
      if (!post) throw new Error(`Unknown post ${slug}`);
      return { contents: `export default ${JSON.stringify(post.html)};`, loader: 'js', watchDirs, watchFiles };
    });
  },
};

const shared = {
  absWorkingDir: ROOT,
  bundle: true,
  jsx: 'automatic',
  jsxImportSource: 'preact',
  logLevel: 'warning',
  plugins: [contentPlugin],
};

const clientOptions = {
  ...shared,
  entryPoints: [path.join(ROOT, 'src/main.jsx')],
  outdir: path.join(OUT, 'app'),
  format: 'esm',
  splitting: true,
  minify: !DEV,
  sourcemap: DEV,
  target: 'es2020',
  entryNames: '[name]-[hash]',
  chunkNames: 'chunk-[hash]',
  assetNames: '[name]-[hash]',
  metafile: true,
  define: { 'process.env.NODE_ENV': DEV ? '"development"' : '"production"' },
};

// Find "/app/main-HASH.js" and its CSS in esbuild's metafile.
function entryFiles(metafile) {
  const rel = (f) => '/' + path.relative(OUT, path.resolve(ROOT, f)).split(path.sep).join('/');
  for (const [file, info] of Object.entries(metafile.outputs)) {
    if (info.entryPoint && info.entryPoint.endsWith('src/main.jsx')) return { js: rel(file), css: rel(info.cssBundle) };
  }
  throw new Error('main.jsx not found in build output');
}

// ---------- HTML pages ----------
const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function writePage(file, { title, description, canonical, ogType = 'website', route = '', app = '', files }) {
  const template = await readFile(path.join(ROOT, 'src/index.html'), 'utf8');
  const values = {
    title: escapeHtml(title), description: escapeHtml(description), canonical, ogType, route,
    app, css: files.css, js: files.js,
    devReload: DEV ? `<script>new EventSource('/esbuild').addEventListener('change', () => location.reload());</script>` : '',
  };
  let html = template.replace(/\{\{(\w+)\}\}/g, (_, k) => values[k] ?? '');
  if (!DEV) html = await minifyHtml(html, { collapseWhitespace: true, conservativeCollapse: true, removeComments: true, minifyCSS: true });
  await mkdir(path.dirname(path.join(OUT, file)), { recursive: true });
  await writeFile(path.join(OUT, file), html);
}

async function writePages(files, render) {
  const { site, posts } = await loadContent({ showHidden: DEV });
  await writePage('index.html', {
    title: site.title, description: site.description, canonical: `${site.url}/`,
    app: render ? await render.renderHome() : '', files,
  });
  await rm(path.join(OUT, 'blog'), { recursive: true, force: true });
  for (const p of posts) {
    await writePage(`blog/${p.slug}.html`, {
      title: `${p.title} - ${site.title}`, description: p.description || p.excerpt,
      canonical: `${site.url}/blog/${p.slug}.html`, ogType: 'article', route: `blog/${p.slug}`,
      app: render ? await render.renderPost(p.slug) : '', files,
    });
  }
  return posts.length;
}

// 404.html is a plain page: inline its two stylesheets as one minified file.
async function write404() {
  let html = await readFile(path.join(ROOT, '404.html'), 'utf8');
  const links = [...html.matchAll(/<link rel="stylesheet" href="\/([^"]+)">\s*/g)];
  const css = (await Promise.all(links.map(([, f]) => readFile(path.join(ROOT, f), 'utf8')))).join('\n');
  const { code } = await esbuild.transform(css, { loader: 'css', minify: !DEV });
  let first = true;
  html = html.replace(/<link rel="stylesheet" href="\/[^"]+">\s*/g, () => (first ? ((first = false), `<style>${code}</style>\n`) : ''));
  if (!DEV) html = await minifyHtml(html, { collapseWhitespace: true, conservativeCollapse: true, removeComments: true, minifyCSS: true, minifyJS: true });
  await writeFile(path.join(OUT, '404.html'), html);
}

async function copyStatic() {
  await cp(path.join(ROOT, 'assets'), path.join(OUT, 'assets'), { recursive: true });
  await writeFile(path.join(OUT, '.nojekyll'), '');
}

// ---------- Production build ----------
async function build() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const result = await esbuild.build(clientOptions);
  const files = entryFiles(result.metafile);

  // Pre-render with the same components, bundled for Node.
  const tmp = path.join(ROOT, 'node_modules/.cache/site');
  await esbuild.build({ ...shared, entryPoints: [path.join(ROOT, 'src/prerender.jsx')], outfile: path.join(tmp, 'prerender.mjs'), platform: 'node', format: 'esm' });
  const render = await import(pathToFileURL(path.join(tmp, 'prerender.mjs')).href + `?t=${Date.now()}`);

  const pages = await writePages(files, render);
  await write404();
  await copyStatic();

  const size = async (p) => {
    const st = await stat(p);
    if (!st.isDirectory()) return st.size;
    let n = 0;
    for (const f of await readdir(p)) n += await size(path.join(p, f));
    return n;
  };
  console.log(`Built home + ${pages} post page(s) into _site/ (${((await size(OUT)) / 1024).toFixed(1)} KB in total)`);
}

// ---------- Dev server ----------
async function dev() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  await copyStatic();
  await write404();
  const pagesPlugin = {
    name: 'pages',
    setup(b) {
      b.onEnd(async (result) => {
        if (result.errors.length) return;
        await writePages(entryFiles(result.metafile), null).catch((e) => console.error(e.message));
        console.log(`[${new Date().toLocaleTimeString()}] rebuilt`);
      });
    },
  };
  const ctx = await esbuild.context({ ...clientOptions, plugins: [contentPlugin, pagesPlugin] });
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: OUT, host: '127.0.0.1', port: 8000 });
  console.log(`Dev server: http://127.0.0.1:${port}/  (edits to src/, css/ and content/ reload the page)`);
}

(DEV ? dev() : build()).catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
