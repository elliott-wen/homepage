# Elliott Wen's homepage

Plain hand-written HTML, CSS and JavaScript in a Windows 98 style. No framework, no build step.

```
index.html            home page: desktop, main browser window (profile + publications), Blog window
404.html              "illegal operation" error page
blog/                 one HTML file per blog post
templates/post.html   starting point for a new post (not deployed)
css/
  base.css            colours, bevels, buttons, group boxes
  window.css          window frame, title bar, status bar
  browser.css         web-browser toolbar and address bar
  desktop.css         desktop icons, taskbar, Start menu, window-manager layout
  home.css            profile, publication list, blog post list
  article.css         blog post text (shared by post pages and the Blog window)
  post.css            blog post page layout
js/
  main.js             home page entry point
  post.js             blog post page entry point
  windows.js          window manager (focus, drag, minimize/maximize, tiling)
  start-menu.js       Start menu (with submenus) and shut-down screen
  browser.js          browser toolbar buttons and status bar
  blog.js             shows posts inside the Blog window (Back/Forward/Home)
  clock.js            taskbar clock
assets/
  icons.svg           shared pixel icons, used as <svg><use href="/assets/icons.svg#i-name"/></svg>
  img/profile.webp    profile photo
```

## Adding a blog post

1. Copy `templates/post.html` to `blog/<name>.html` and write the post.
2. Add an item for it to the post list in the Blog window in `index.html` (newest first).
   The Blog window previews each post with its opening paragraphs (about 400 characters);
   the one-line summary in that item is only shown if the preview cannot load.

## Previewing

The scripts are ES modules, so open the site through a local web server rather than as a file:

```
python3 -m http.server 8000
```

then visit http://127.0.0.1:8000/.

## Deploying

Pushing to `master` copies the site files to the `gh-pages` branch (`.github/workflows/deploy.yml`),
which serves https://www.elliottwen.info.
