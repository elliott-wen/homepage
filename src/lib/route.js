// Routes live in the URL hash, so the site works on any static host:
//   /                      home (profile, blog list, publications)
//   /#blog, /#publications home, scrolled to that list
//   /#blog/<slug>          a post, shown inside the browser window
// Each post also has a pre-rendered page at /blog/<slug>.html for search engines and links.

export const HOME = { page: 'home' };

export function parseRoute(text = '') {
  const h = text.replace(/^#?\/?/, '');
  const post = h.match(/^blog\/([a-z0-9-]+)$/);
  if (post) return { page: 'post', slug: post[1] };
  if (h === 'blog' || h === 'publications') return { page: 'home', section: h };
  return HOME;
}

export const routeKey = (r) => (r.page === 'post' ? `blog/${r.slug}` : r.section || '');

export const sameRoute = (a, b) => routeKey(a) === routeKey(b);

// The address shown in the browser window's address bar.
export const routeAddress = (r, origin) => (r.page === 'post' ? `${origin}/blog/${r.slug}.html` : `${origin}/`);

// Keep the real URL in step without adding browser history entries.
export function syncUrl(r) {
  const key = routeKey(r);
  const url = key ? `/#${key}` : '/';
  if (location.pathname + location.hash !== url) history.replaceState(null, '', url);
}
