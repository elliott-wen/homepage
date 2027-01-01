import { site, profile, publications, posts, findPost } from './lib/content.js';
import { HOME } from './lib/route.js';
import { Profile } from './pages/Profile.jsx';
import { BlogList } from './pages/BlogList.jsx';
import { Publications } from './pages/Publications.jsx';
import { PostView } from './pages/PostView.jsx';

export function App({ initialRoute = HOME, initialHtml }) {
  const single = initialRoute.page === 'post';
  const post = single && findPost(initialRoute.slug);
  const blog = site.showBlog !== false;
  return (
    <div class="page" id="top">
      <header style={{ backgroundImage: "url(/assets/img/hills.svg), var(--sky)" }}>
        <a href="/">{site.title}</a>
        <div>{site.tagline}</div>
      </header>
      <nav>
        <a href="/">Home</a>
        {blog && <a href="/#blog">Blog</a>}
        <a href="/#publications">Publications</a>
        <a href="#about">About</a>
      </nav>
      <div class="columns">
        <main>
          {single ? (
            <>
              <PostView post={post} html={initialHtml} error={!post || initialHtml == null} author={profile.name} />
              <a href="/#blog">« Back to all posts</a>
            </>
          ) : (
            <>
              {blog && <BlogList posts={posts} author={profile.name} />}
              <Publications years={publications} me={profile.authorName} scholar={profile.links.scholar} />
            </>
          )}
        </main>
        <aside>
          <Profile profile={profile} />
          {posts.length > 0 && <>
            <h2>Recent Posts</h2>
            <ul>{posts.slice(0, 5).map(p => <li key={p.slug}><a href={`/blog/${p.slug}.html`}>{p.title}</a></li>)}</ul>
          </>}
          <h2>Links</h2>
          <ul>
            <li><a href={profile.links.email}>Email</a></li>
            <li><a href={profile.links.scholar}>Google Scholar</a></li>
            <li><a href={profile.links.github}>GitHub</a></li>
          </ul>
        </aside>
      </div>
      <footer>© {profile.name} · <a href="#top">Back to top ↑</a></footer>
    </div>
  );
}
