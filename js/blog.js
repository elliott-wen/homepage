// Blog posts open inside the main window instead of leaving the page.
//
// Each post is still a normal page in blog/ (for direct links and search engines).
// Here we fetch that page and show its <article> in place of the blog and publication
// lists, with working Back / Forward / Home buttons. A post can be linked as /#blog/<name>.
export function initBlog({ win, openWindow }) {
  if (!win) return;
  const listView = win.querySelector('.home-list');
  const postView = win.querySelector('.blog-post');
  const backBtn = win.querySelector('[data-blog="back"]');
  const fwdBtn = win.querySelector('[data-blog="forward"]');
  const homeBtn = win.querySelector('[data-blog="home"]');
  const title = win.querySelector('.title-bar-text h1');
  const urlField = win.querySelector('.address-url');
  const statusText = win.querySelector('.status-text');
  const throbber = win.querySelector('.throbber');
  const listTitle = title.textContent;
  const listUrl = urlField.textContent;

  let current = null;   // name of the post on screen, or null for the list
  let forward = null;   // post we came back from (for the Forward button)

  const nameOf = (href) => new URL(href, location.href).pathname.replace(/^.*\/blog\//, '').replace(/\.html$/, '');
  const pageUrl = (name) => new URL(`blog/${name}.html`, location.href);

  function setHash(hash) {
    history.replaceState(null, '', location.pathname + location.search + hash);
  }
  function updateButtons() {
    backBtn.disabled = !current;
    fwdBtn.disabled = !(!current && forward);
  }
  function scrollTop() {
    win.querySelectorAll('.page-inner, .home-main').forEach((el) => { el.scrollTop = 0; });
  }

  function showList(hash = '') {
    if (current) forward = current;
    current = null;
    postView.hidden = true;
    postView.replaceChildren();
    listView.hidden = false;
    title.textContent = listTitle;
    urlField.textContent = listUrl;
    setHash(hash);
    updateButtons();
    scrollTop();
  }

  // Fetch a post page once and reuse it (for the excerpt and for opening it).
  const cache = new Map();
  function loadArticle(name) {
    if (!cache.has(name)) {
      const url = pageUrl(name);
      cache.set(name, fetch(url).then(async (res) => {
        if (!res.ok) throw new Error(res.status);
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        const article = doc.querySelector('article');
        if (!article) throw new Error('no article');
        return article;
      }));
      cache.get(name).catch(() => cache.delete(name)); // allow a retry later
    }
    // Hand out a copy so the cached original stays untouched.
    return cache.get(name).then((a) => a.cloneNode(true));
  }

  async function showPost(name) {
    const url = pageUrl(name);
    throbber && throbber.classList.add('busy');
    statusText.textContent = `Opening page ${url.href}...`;
    let article, heading;
    try {
      article = await loadArticle(name);
      // Make relative links and images in the post work from the home page.
      article.querySelectorAll('[href], [src]').forEach((el) => {
        ['href', 'src'].forEach((attr) => {
          const v = el.getAttribute(attr);
          if (v && !v.startsWith('#')) el.setAttribute(attr, new URL(v, url).href);
        });
      });
      heading = (article.querySelector('h1') || {}).textContent || name;
    } catch (err) {
      article = pageError(url);
      heading = 'Cannot find server';
    } finally {
      throbber && throbber.classList.remove('busy');
      statusText.textContent = 'Done';
    }

    current = name;
    forward = null;
    postView.replaceChildren(document.importNode(article, true));
    listView.hidden = true;
    postView.hidden = false;
    title.textContent = `${heading} - Web Browser`;
    urlField.textContent = url.href;
    setHash(`#blog/${name}`);
    updateButtons();
    scrollTop();
  }

  function pageError(url) {
    const box = document.createElement('div');
    box.className = 'page-error';
    box.innerHTML = '<h2>The page cannot be displayed</h2><p>The page you are looking for is currently unavailable.</p><p><a></a></p>';
    const a = box.querySelector('a');
    a.href = url.href;
    a.textContent = 'Try opening it directly';
    return box;
  }

  // Longer previews: replace each post's one-line summary with the opening of the post.
  const EXCERPT_CHARS = 400;
  function excerptOf(article) {
    let text = '';
    for (const p of article.querySelectorAll(':scope > p:not(.post-meta)')) {
      text += (text ? ' ' : '') + p.textContent.replace(/\s+/g, ' ').trim();
      if (text.length >= EXCERPT_CHARS) break;
    }
    if (text.length <= EXCERPT_CHARS) return text;
    const cut = text.slice(0, EXCERPT_CHARS);
    return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '...';
  }
  listView.querySelectorAll('.post-list li').forEach((li) => {
    const link = li.querySelector('a[href]');
    const summary = li.querySelector('p');
    if (!link || !summary) return;
    loadArticle(nameOf(link.href)).then((article) => {
      const text = excerptOf(article);
      if (!text) return;
      summary.textContent = text + ' ';
      const more = document.createElement('a');
      more.className = 'read-more';
      more.href = link.href;
      more.textContent = 'Read more »';
      summary.appendChild(more);
    }).catch(() => { /* keep the hand-written summary */ });
  });

  // Clicking a post in the list opens it here (Ctrl/Cmd/middle-click still opens a new tab).
  listView.addEventListener('click', (e) => {
    const a = e.target.closest('.post-list a[href]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    showPost(nameOf(a.href));
  });

  backBtn.addEventListener('click', () => showList());
  homeBtn.addEventListener('click', () => showList());

  // Blog / Publications shortcuts (desktop icon, Start menu): leave the post and go to that list.
  document.querySelectorAll('[data-section]').forEach((a) => {
    a.addEventListener('click', () => {
      if (!current) return;
      showList('#' + a.dataset.section);
      document.getElementById(a.dataset.section).scrollIntoView({ block: 'start' });
    });
  });
  fwdBtn.addEventListener('click', () => { if (forward) showPost(forward); });

  // Arriving with /#blog/<name>: open the window and that post.
  const m = location.hash.match(/^#blog\/([\w-]+)$/);
  if (m) {
    openWindow('home');
    showPost(m[1]);
  }
}
