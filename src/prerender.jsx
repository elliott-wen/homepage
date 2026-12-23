// Build-time only: render pages to HTML, so the site is readable before (or without)
// JavaScript, and search engines see the full content. See scripts/build.mjs.
import { renderToString } from 'preact-render-to-string';
import { App } from './App.jsx';
import { site, profile, posts, loadPost } from './lib/content.js';
import { HOME } from './lib/route.js';

export { site, profile, posts };

export async function renderHome() {
  return renderToString(<App initialRoute={HOME} />);
}

export async function renderPost(slug) {
  const html = await loadPost(slug);
  return renderToString(<App initialRoute={{ page: 'post', slug }} initialHtml={html} />);
}
