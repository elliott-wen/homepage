export function BlogList({ posts, author }) {
  return (
    <section id="blog" aria-label="Blog">
      {posts.length === 0 && <p>No posts yet. Check back soon!</p>}
      {posts.map(p => (
        <article key={p.slug}>
          <h2><a href={`/blog/${p.slug}.html`}>{p.title}</a></h2>
          <div class="post-meta">Posted on <time datetime={p.date}>{p.dateLong}</time> by {author}</div>
          <p>{p.excerpt}</p>
          <a class="more" href={`/blog/${p.slug}.html`}>Continue reading »</a>
        </article>
      ))}
    </section>
  );
}
