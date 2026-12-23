// The whole site: a desktop with one browser window, the taskbar and the Start menu.
//
// The browser window shows either the home page (profile, blog list, publications)
// or one blog post, with its own Back / Forward / Home buttons.
import { useState, useEffect, useRef } from 'preact/hooks';
import { site, profile, publications, posts, findPost, loadPost } from './lib/content.js';
import { HOME, sameRoute, routeAddress, syncUrl } from './lib/route.js';
import { useWindowManager } from './lib/useWindowManager.js';
import { DesktopIcons } from './components/DesktopIcons.jsx';
import { BrowserWindow } from './components/BrowserWindow.jsx';
import { Taskbar } from './components/Taskbar.jsx';
import { StartMenu } from './components/StartMenu.jsx';
import { Shutdown } from './components/Shutdown.jsx';
import { Profile } from './pages/Profile.jsx';
import { BlogList } from './pages/BlogList.jsx';
import { Publications } from './pages/Publications.jsx';
import { PostView } from './pages/PostView.jsx';

const WINDOWS = [{ id: 'home', label: site.title, icon: 'globe' }];
const WINDOW_IDS = WINDOWS.map((w) => w.id);

// initialRoute/initialHtml: what the page was pre-rendered with (so loading it matches).
// startRoute: where the visitor actually asked to go (the URL hash), applied after loading.
export function App({ initialRoute = HOME, initialHtml = null, startRoute = null }) {
  const wm = useWindowManager(WINDOW_IDS);
  const [route, setRoute] = useState(initialRoute);
  const [html, setHtml] = useState(initialHtml);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [forward, setForward] = useState(null); // post we came back from
  const [origin, setOrigin] = useState(site.url);
  const [startOpen, setStartOpen] = useState(false);
  const [shutdown, setShutdown] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState(null);
  const pageRef = useRef(null);
  const pending = useRef(null);

  const go = (next) => {
    if (next.page === 'post') {
      pending.current = next.slug;
      setBusy(true);
      loadPost(next.slug)
        .then((h) => { if (pending.current === next.slug) { setHtml(h); setError(false); setRoute(next); } })
        .catch(() => { if (pending.current === next.slug) { setError(true); setRoute(next); } })
        .finally(() => { if (pending.current === next.slug) setBusy(false); });
    } else {
      pending.current = null;
      setBusy(false);
      setRoute(next);
    }
  };

  const nav = {
    back: route.page === 'post' ? () => { setForward(route.slug); go(HOME); } : null,
    forward: route.page !== 'post' && forward ? () => go({ page: 'post', slug: forward }) : null,
    home: () => { if (route.page === 'post') setForward(route.slug); go(HOME); },
    refresh: () => { setBusy(true); setTimeout(() => location.reload(), 450); },
  };

  const openPost = (slug) => { setForward(null); go({ page: 'post', slug }); };
  const showSection = (section) => { wm.open('home'); go({ page: 'home', section }); };

  // After loading: real origin for the address bar, then the route from the URL hash.
  useEffect(() => {
    setOrigin(location.origin);
    if (startRoute && !sameRoute(startRoute, initialRoute)) go(startRoute);
  }, []);

  // Keep the URL, the tab title and the scroll position in step with the route.
  const post = route.page === 'post' ? findPost(route.slug) : null;
  useEffect(() => {
    syncUrl(route);
    document.title = post ? `${post.title} - ${site.title}` : site.title;
    const page = pageRef.current;
    if (route.section) {
      document.getElementById(route.section)?.scrollIntoView({ block: 'start' });
    } else if (page) {
      page.scrollTop = 0;
      page.querySelectorAll('.home-main').forEach((el) => { el.scrollTop = 0; });
    }
  }, [route]);

  const title = post ? post.title : site.title;

  return (
    <>
      <main class="desktop" id="desktop" ref={wm.desktopRef}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget || e.target.classList.contains('icons')) { setSelectedIcon(null); wm.focus(null); }
        }}>
        <DesktopIcons links={profile.links} selected={selectedIcon} onSelect={setSelectedIcon} />
        <BrowserWindow id="home" wm={wm} title={title} address={routeAddress(route, origin)} busy={busy} nav={nav} pageRef={pageRef}>
          <Profile profile={profile} />
          <div class="home-main">
            {route.page === 'post' ? (
              <PostView post={post || { title: route.slug, date: '', dateLong: '' }} html={html} author={profile.name} error={error || !post} />
            ) : (
              <div class="home-list">
                {posts.length > 0 && <BlogList intro={site.blogIntro} posts={posts} onOpen={openPost} />}
                <Publications years={publications} me={profile.authorName} scholar={profile.links.scholar} />
              </div>
            )}
          </div>
        </BrowserWindow>
      </main>

      <StartMenu open={startOpen} onClose={() => setStartOpen(false)} links={profile.links} hasBlog={posts.length > 0}
        onNavigate={showSection} onShutdown={() => setShutdown(true)} />
      <Taskbar wm={wm} windows={WINDOWS} startOpen={startOpen} onStart={() => setStartOpen(!startOpen)} />
      {shutdown && <Shutdown onWake={() => setShutdown(false)} />}
    </>
  );
}

