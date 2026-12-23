// Browser entry point: styles, then start the app on the pre-rendered page.
import '../css/base.css';
import '../css/window.css';
import '../css/browser.css';
import '../css/desktop.css';
import '../css/home.css';
import '../css/article.css';

import { hydrate, render } from 'preact';
import { App } from './App.jsx';
import { parseRoute } from './lib/route.js';
import { loadPost } from './lib/content.js';

const root = document.getElementById('app');
// The route this page was pre-rendered for (a post page says data-route="blog/<slug>").
const initialRoute = parseRoute(root.dataset.route || '');
// Where the visitor asked to go: the URL hash if there is one, otherwise this page's own route.
const startRoute = location.hash ? parseRoute(location.hash) : initialRoute;

async function start() {
  // A pre-rendered post page needs the post's text before taking over, so nothing flickers.
  const initialHtml = initialRoute.page === 'post' ? await loadPost(initialRoute.slug).catch(() => null) : null;
  const app = <App initialRoute={initialRoute} initialHtml={initialHtml} startRoute={startRoute} />;
  if (root.firstElementChild) hydrate(app, root);
  else render(app, root); // development: the page is not pre-rendered
}
start();
