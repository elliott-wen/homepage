// Build the deployable site into _site/: bundle + minify CSS and JS, minify HTML.
//
// The source stays readable and works as-is (python3 -m http.server). For each HTML page this:
//   * combines its <link rel="stylesheet"> files, in order, into one minified CSS file
//   * bundles its <script type="module"> entry with esbuild (shared code split into chunks)
//   * names the outputs by content hash, so browsers and caches never serve a stale mix
//   * minifies the HTML itself
// Everything else that is deployed (assets/, .nojekyll) is copied unchanged.
//
// Usage: npm run build   (or: npm run preview, to build and serve _site on port 8001)

import { readFile, writeFile, mkdir, rm, cp, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import * as esbuild from 'esbuild';
import { minify as minifyHtml } from 'html-minifier-terser';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, '_site');

// Pages to build, and files/folders copied as they are.
const PAGES = ['index.html', '404.html', ...(await listHtml('blog'))];
const COPY = ['assets', '.nojekyll'];

const LINK_RE = /<link rel="stylesheet" href="([^"]+)">\s*/g;
const SCRIPT_RE = /<script type="module" src="([^"]+)"><\/script>/g;

async function listHtml(dir) {
  const files = await readdir(path.join(ROOT, dir)).catch(() => []);
  return files.filter((f) => f.endsWith('.html')).sort().map((f) => `${dir}/${f}`);
}

// "/css/a.css" or "css/a.css" (relative to the page) -> path inside the repo
function resolveRef(page, ref) {
  return ref.startsWith('/') ? ref.slice(1) : path.posix.join(path.posix.dirname(page), ref);
}

const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10);

async function main() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const sources = Object.fromEntries(await Promise.all(
    PAGES.map(async (p) => [p, await readFile(path.join(ROOT, p), 'utf8')])));

  // ---------- JavaScript: one esbuild run for all entry points ----------
  const entries = new Set();
  for (const [page, html] of Object.entries(sources)) {
    for (const [, src] of html.matchAll(SCRIPT_RE)) entries.add(resolveRef(page, src));
  }
  const jsOut = {}; // source entry -> "/js/main-HASH.js"
  if (entries.size) {
    const result = await esbuild.build({
      entryPoints: [...entries].map((e) => path.join(ROOT, e)),
      bundle: true,
      splitting: true,
      format: 'esm',
      minify: true,
      target: 'es2020',
      outdir: path.join(OUT, 'js'),
      entryNames: '[name]-[hash]',
      chunkNames: 'chunk-[hash]',
      metafile: true,
      logLevel: 'warning',
    });
    for (const [out, info] of Object.entries(result.metafile.outputs)) {
      if (info.entryPoint) jsOut[info.entryPoint] = '/' + path.relative(OUT, path.resolve(ROOT, out)).split(path.sep).join('/');
    }
  }

  // ---------- CSS: one combined file per distinct list of stylesheets ----------
  const cssOut = new Map(); // "a.css|b.css" -> "/css/site-HASH.css"
  async function bundleCss(files) {
    const key = files.join('|');
    if (!cssOut.has(key)) {
      const joined = (await Promise.all(files.map((f) => readFile(path.join(ROOT, f), 'utf8')))).join('\n');
      const { code } = await esbuild.transform(joined, { loader: 'css', minify: true, target: ['chrome100', 'firefox100', 'safari15'] });
      const name = `/css/site-${hash(code)}.css`;
      await mkdir(path.join(OUT, 'css'), { recursive: true });
      await writeFile(path.join(OUT, name), code);
      cssOut.set(key, name);
    }
    return cssOut.get(key);
  }

  // ---------- HTML ----------
  for (const [page, html] of Object.entries(sources)) {
    let out = html;

    const sheets = [...html.matchAll(LINK_RE)].map(([, href]) => resolveRef(page, href));
    if (sheets.length) {
      const bundled = await bundleCss(sheets);
      let first = true;
      out = out.replace(LINK_RE, () => {
        if (!first) return '';
        first = false;
        return `<link rel="stylesheet" href="${bundled}">\n`;
      });
    }

    out = out.replace(SCRIPT_RE, (tag, src) => {
      const entry = resolveRef(page, src);
      const built = jsOut[entry];
      if (!built) throw new Error(`No bundle for ${entry} (from ${page})`);
      return `<script type="module" src="${built}"></script>`;
    });

    out = await minifyHtml(out, {
      collapseWhitespace: true,
      conservativeCollapse: true, // keep a space where one existed: safe for inline text
      removeComments: true,       // drops authoring notes like the "add a post" comments
      minifyCSS: true,
      minifyJS: true,
      removeRedundantAttributes: true,
      useShortDoctype: true,
    });

    await mkdir(path.dirname(path.join(OUT, page)), { recursive: true });
    await writeFile(path.join(OUT, page), out);
  }

  // ---------- Static files ----------
  for (const item of COPY) {
    await cp(path.join(ROOT, item), path.join(OUT, item), { recursive: true }).catch((e) => {
      if (e.code !== 'ENOENT') throw e;
    });
  }

  // ---------- Report ----------
  const kb = (n) => (n / 1024).toFixed(1) + ' KB';
  const srcSize = await sizeOf(['index.html', '404.html', 'blog', 'css', 'js'].map((p) => path.join(ROOT, p)));
  const outSize = await sizeOf(['index.html', '404.html', 'blog', 'css', 'js'].map((p) => path.join(OUT, p)));
  console.log(`Built ${PAGES.length} pages, ${cssOut.size} stylesheet bundles, ${Object.keys(jsOut).length} script entries into _site/`);
  console.log(`HTML + CSS + JS: ${kb(srcSize)} source -> ${kb(outSize)} built`);
}

async function sizeOf(paths) {
  let total = 0;
  for (const p of paths) {
    const st = await stat(p).catch(() => null);
    if (!st) continue;
    if (st.isDirectory()) total += await sizeOf((await readdir(p)).map((f) => path.join(p, f)));
    else total += st.size;
  }
  return total;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
