// Home page entry point. The page works without JavaScript; this adds the desktop behaviour.
import { initClock } from './clock.js';
import { initWindows } from './windows.js';
import { initStartMenu } from './start-menu.js';
import { initBrowser } from './browser.js';
import { initBlog } from './blog.js';

initClock(document.getElementById('clock'));

const windows = initWindows({
  desktop: document.getElementById('desktop'),
  tasks: document.getElementById('tasks'),
});

initStartMenu({
  button: document.getElementById('start-button'),
  menu: document.getElementById('start-menu'),
  shutdown: document.getElementById('shutdown'),
  shutdownItem: document.getElementById('shutdown-item'),
});

document.querySelectorAll('.browser').forEach(initBrowser);

initBlog({
  win: document.getElementById('home'),
  openWindow: (id) => windows.open(document.getElementById(id)),
});
