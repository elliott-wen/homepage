// Browser entry point: styles, then start the app on the pre-rendered page.
import '../css/base.css';

import { hydrate, render } from 'preact';
import { App } from './App.jsx';
import { parseRoute } from './lib/route.js';
import { loadPost } from './lib/content.js';

const root = document.getElementById('app');
// The route this page was pre-rendered for (a post page says data-route="blog/<slug>").
const initialRoute = parseRoute(root.dataset.route || '');

async function start() {
  // A pre-rendered post page needs the post's text before taking over, so nothing flickers.
  const initialHtml = initialRoute.page === 'post' ? await loadPost(initialRoute.slug).catch(() => null) : null;
  const app = <App initialRoute={initialRoute} initialHtml={initialHtml} />;
  if (root.firstElementChild) hydrate(app, root);
  else render(app, root); // development: the page is not pre-rendered
}

// Preserve bookmarks from the former hash router.
function followBookmark() {
  const route = parseRoute(location.hash);
  if (route.page === 'post') location.replace(`/blog/${route.slug}.html`);
  else if (route.section && initialRoute.page === 'post') location.replace('/' + location.hash);
  else if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
window.addEventListener('hashchange', followBookmark);
start().then(followBookmark);
