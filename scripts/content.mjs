// Reads the editable content in content/ and turns it into data for the app.
//
//   content/site.json               site title, description, tagline, showBlog
//                                   (showBlog: false leaves every post out of the live site;
//                                   the dev server still shows them)
//   content/profile.json            name, title, photo, interests, links
//   content/publications/<year>.json  one small file per year
//   content/blog/<slug>.md          one post per file, with a front-matter header
//
// Used by scripts/build.mjs at build time; nothing here runs in the browser.

import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { marked } from 'marked';

export const CONTENT_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'content');
const EXCERPT_CHARS = 400;

const readJson = async (file) => JSON.parse(await readFile(path.join(CONTENT_DIR, file), 'utf8'));
const list = async (dir, ext) =>
  (await readdir(path.join(CONTENT_DIR, dir)).catch(() => [])).filter((f) => f.endsWith(ext));

// "---\nkey: value\n---\nbody" -> { meta, body }. Values may be wrapped in quotes.
function frontMatter(text, file) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing the --- header block`);
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const i = line.indexOf(':');
    if (i < 0) throw new Error(`${file}: bad header line "${line}"`);
    let value = line.slice(i + 1).trim();
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    meta[line.slice(0, i).trim()] = value;
  }
  return { meta, body: m[2] };
}

const stripTags = (html) => html.replace(/<[^>]+>/g, '');
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// Opening paragraphs of a post, about EXCERPT_CHARS long, for the blog list.
function excerptOf(html) {
  let text = '';
  for (const [, p] of html.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    text += (text ? ' ' : '') + decode(stripTags(p)).replace(/\s+/g, ' ').trim();
    if (text.length >= EXCERPT_CHARS) break;
  }
  if (text.length <= EXCERPT_CHARS) return text;
  const cut = text.slice(0, EXCERPT_CHARS);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '...';
}

export async function loadPost(file) {
  const slug = path.basename(file, '.md');
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`content/blog/${file}: use lowercase letters, digits and dashes in the file name`);
  const { meta, body } = frontMatter(await readFile(path.join(CONTENT_DIR, 'blog', file), 'utf8'), `content/blog/${file}`);
  for (const key of ['title', 'date']) {
    if (!meta[key]) throw new Error(`content/blog/${file}: the header needs a "${key}:" line`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`content/blog/${file}: date must look like 2026-12-23`);
  // Comments (<!-- ... -->) are notes to yourself: never published.
  const html = marked.parse(body.replace(/<!--[\s\S]*?-->/g, ''), { gfm: true }).trim();
  return { slug, title: meta.title, date: meta.date, description: meta.description || '', html, excerpt: excerptOf(html) };
}

export async function loadContent({ showHidden = false } = {}) {
  const [site, profile] = await Promise.all([readJson('site.json'), readJson('profile.json')]);

  const years = (await list('publications', '.json')).map((f) => f.replace('.json', ''))
    .filter((year) => Number(year) >= 2024).sort().reverse();
  const publications = await Promise.all(years.map(async (year) => ({ year, items: await readJson(`publications/${year}.json`) })));

  // Files starting with _ (like _template.md) are not published, and with "showBlog": false
  // in site.json no post is published: no post pages, no blog list, nothing about posts in the app.
  // The dev server passes { showHidden: true } so the posts can still be read and edited locally.
  const files = site.showBlog === false && !showHidden ? [] : (await list('blog', '.md')).filter((f) => !f.startsWith('_'));
  const posts = await Promise.all(files.map(loadPost));
  posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

  return { site, profile, publications, posts };
}

export const formatDate = (iso, month = 'short') =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month, year: 'numeric', timeZone: 'UTC' });
