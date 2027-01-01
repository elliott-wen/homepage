// Routes live in the URL hash, so the site works on any static host:
//   /                      home (profile, blog list, publications)
//   /#blog, /#publications home, scrolled to that list
//   /#blog/<slug>          a post
// Each post also has a pre-rendered page at /blog/<slug>.html for search engines and links.

export const HOME = { page: 'home' };

export function parseRoute(text = '') {
  const h = text.replace(/^#?\/?/, '');
  const post = h.match(/^blog\/([a-z0-9-]+)$/);
  if (post) return { page: 'post', slug: post[1] };
  if (h === 'blog' || h === 'publications') return { page: 'home', section: h };
  return HOME;
}
