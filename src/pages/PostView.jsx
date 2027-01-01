export function PostView({ post, html, author, error }) {
  if (error) {
    return (
      <div class="blog-post">
        <div class="page-error">
          <h2>The page cannot be displayed</h2>
          <p>The page you are looking for is currently unavailable.</p>
        </div>
      </div>
    );
  }
  return (
    <div class="blog-post">
      <article class="article">
        <h1>{post.title}</h1>
        <p class="post-meta">Posted on <time datetime={post.date}>{post.dateLong}</time> by {author}</p>
        <div class="post-body" dangerouslySetInnerHTML={{ __html: html || '' }} />
      </article>
    </div>
  );
}
