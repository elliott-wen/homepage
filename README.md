# Elliott Wen's homepage

Plain hand-written HTML, CSS and JavaScript in a Windows 98 style. No framework, no build step.

```
index.html            home page: desktop and one browser window (profile, then blog list and publications)
404.html              "illegal operation" error page
blog/                 one HTML file per blog post
templates/post.html   starting point for a new post (not deployed)
css/
  base.css            colours, bevels, buttons, group boxes
  window.css          window frame, title bar, status bar
  browser.css         web-browser toolbar and address bar
  desktop.css         desktop icons, taskbar, Start menu, window-manager layout
  home.css            profile, publication list, blog post list
  article.css         blog post text (shared by post pages and the home page)
  post.css            blog post page layout
js/
  main.js             home page entry point
  post.js             blog post page entry point
  windows.js          window manager (focus, drag, minimize/maximize, tiling)
  start-menu.js       Start menu (with submenus) and shut-down screen
  browser.js          browser toolbar buttons and status bar
  blog.js             opens posts inside the home page window (Back/Forward/Home)
  clock.js            taskbar clock
assets/
  icons.svg           shared pixel icons, used as <svg><use href="/assets/icons.svg#i-name"/></svg>
  img/profile.webp    profile photo
```

## Adding a blog post

1. Copy `templates/post.html` to `blog/<name>.html` and write the post.
2. Add an item for it to the blog post list in `index.html` (newest first).
   The home page previews each post with its opening paragraphs (about 400 characters);
   the one-line summary in that item is only shown if the preview cannot load.

## Previewing

The scripts are ES modules, so open the site through a local web server rather than as a file:

```
python3 -m http.server 8000
```

then visit http://127.0.0.1:8000/. This serves the readable source directly; no build needed while editing.

To see the minified version that gets deployed:

```
npm ci            # once, installs the pinned build tools
npm run preview   # builds _site/ and serves it on http://127.0.0.1:8001/
```

## Building and deploying

`scripts/build.mjs` produces `_site/`:

- each page's stylesheets are combined into one minified CSS file,
- each page's script is bundled and minified with esbuild (shared code goes into a chunk),
- output files are named by content hash, so caches never serve a stale mix,
- the HTML is minified (authoring comments are removed),
- `assets/` and `.nojekyll` are copied as they are; `templates/` is not deployed.

Pushing to `master` runs `.github/workflows/deploy.yml`, which installs the tools with `npm ci`,
runs the build, and publishes `_site/` to the `gh-pages` branch that serves https://www.elliottwen.info.
Pull requests run the build only.
