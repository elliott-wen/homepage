# Elliott Wen's homepage

A Windows 98 style desktop, built as a small single-page app with [Preact](https://preactjs.com/)
(a 4 KB alternative to React). Pages are pre-rendered at build time, so the site is readable
without JavaScript and search engines see everything.

## Editing content

Everything you normally change lives in `content/`, one small file per thing:

```
content/
  site.json                 site title, description, blog intro line
  profile.json              name, title, photo, research interests, about, links
  publications/2026.json    one file per year (add 2028.json when the year comes)
  blog/<name>.md            one file per blog post, in Markdown
  blog/_template.md         copy this to start a new post (files starting with _ are not published)
```

**A new post:** copy `content/blog/_template.md` to `content/blog/<name>.md` (lowercase, dashes),
fill in the header (`title`, `date`, `description`) and write the post. It appears in the blog
list automatically, newest first; the preview is the post's opening paragraphs. HTML comments
(`<!-- ... -->`) are notes to yourself and are never published.

**A new paper:** add an entry at the top of that year's file:

```json
{
  "title": "Paper title",
  "authors": ["A. Author", "E. Wen", "B. Author"],
  "venue": "ICSE 2027",
  "award": "Best Paper",
  "links": [{"label": "PDF", "url": "https://..."}]
}
```

`award` and `links` are optional. The name matching `authorName` in `profile.json` is shown in bold.

## Working on the site

```
npm ci          # once: installs the pinned tools
npm run dev     # http://127.0.0.1:8000/ - rebuilds and reloads when src/, css/ or content/ change
npm run build   # production build into _site/
npm run preview # build, then serve _site/ on http://127.0.0.1:8001/
```

Changes to `scripts/` need the dev server restarted.

## Code layout

```
src/
  main.jsx                  browser entry: styles, then start the app
  prerender.jsx             build-time rendering of pages to HTML
  App.jsx                   the desktop: browser window, taskbar, Start menu; routing
  index.html                page template
  lib/content.js            access to the content (generated from content/)
  lib/route.js              routes in the URL hash (#blog/<name>, #publications)
  lib/useWindowManager.js   window focus, drag, minimize/maximize, tiling
  components/               Window, BrowserWindow, Taskbar, StartMenu, Clock, DesktopIcons, Shutdown, Icon
  pages/                    Profile, BlogList, Publications, PostView
css/                        styles, one file per area (base, window, browser, desktop, home, article)
assets/                     icons.svg (pixel icons), img/profile.webp
404.html                    the "illegal operation" error page
scripts/
  build.mjs                 build and dev server (esbuild)
  content.mjs               reads content/: Markdown, front matter, publication files
```

## Deploying

Pushing to `master` runs `.github/workflows/deploy.yml`: `npm ci`, `npm run build`, then publishes
`_site/` to the `gh-pages` branch that serves https://www.elliottwen.info. Pull requests run the
build only. Built files are named by content hash, so caches never serve a stale mix, and each
post's text is its own small file, downloaded only when the post is opened.

Old post links (`/blog/<name>.html`) still work: each post also gets a pre-rendered page there.
