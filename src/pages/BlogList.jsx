// The blog list: each post with its date and the opening of the post as a preview.
import { Icon } from '../components/Icon.jsx';

// Plain click opens the post in the window; Ctrl/Cmd/Shift/middle click opens its own page.
const opener = (slug, onOpen) => (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  onOpen(slug);
};

export function BlogList({ intro, posts, onOpen }) {
  return (
    <section class="blog-page" id="blog">
      <div class="list-header"><Icon name="notepad" /><h2>Blog</h2></div>
      <p class="blog-intro">{intro}</p>
      <ul class="post-list">
        {posts.length === 0 && <li class="empty">No posts yet. Check back soon!</li>}
        {posts.map((p) => (
          <li key={p.slug}>
            <a href={`/blog/${p.slug}.html`} onClick={opener(p.slug, onOpen)}>{p.title}</a>
            <time datetime={p.date}>{p.dateShort}</time>
            <p>
              {p.excerpt}{' '}
              <a class="read-more" href={`/blog/${p.slug}.html`} onClick={opener(p.slug, onOpen)}>Read more »</a>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
