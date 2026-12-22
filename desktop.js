// A tiny Windows 98 style window manager. The page is fully usable without it.
(function () {
  'use strict';

  var body = document.body;
  var desktop = document.getElementById('desktop');
  var tasks = document.getElementById('tasks');
  var startBtn = document.getElementById('start-button');
  var startMenu = document.getElementById('start-menu');
  var shutdown = document.getElementById('shutdown');
  var wide = window.matchMedia('(min-width: 900px) and (min-height: 560px)');
  var windows = Array.prototype.slice.call(document.querySelectorAll('.window'));
  var zTop = 10;

  // ---------- Clock ----------
  var clock = document.getElementById('clock');
  function tick() {
    var now = new Date();
    clock.textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    clock.title = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }
  tick();
  setInterval(tick, 10000);

  // ---------- Taskbar buttons ----------
  function taskFor(win) { return tasks.querySelector('[data-win="' + win.id + '"]'); }

  function addTask(win) {
    if (taskFor(win)) return;
    var b = document.createElement('button');
    b.className = 'task';
    b.dataset.win = win.id;
    b.innerHTML = win.querySelector('.title-bar-text svg').outerHTML + '<span></span>';
    b.querySelector('span').textContent = win.dataset.title;
    b.addEventListener('click', function () {
      if (win.classList.contains('minimized')) { restore(win); }
      else if (win.classList.contains('active-win')) { minimize(win); }
      else { focus(win); }
    });
    tasks.appendChild(b);
  }

  // ---------- Window state ----------
  function focus(win) {
    windows.forEach(function (w) {
      var on = w === win;
      w.classList.toggle('active-win', on);
      w.classList.toggle('inactive', !on);
      var t = taskFor(w);
      if (t) t.classList.toggle('active', on && !w.classList.contains('minimized'));
    });
    if (win) win.style.zIndex = ++zTop;
  }

  function topVisible() {
    var best = null;
    windows.forEach(function (w) {
      if (w.classList.contains('closed') || w.classList.contains('minimized')) return;
      if (!best || (+w.style.zIndex || 0) > (+best.style.zIndex || 0)) best = w;
    });
    return best;
  }

  function open(win, section) {
    win.classList.remove('closed', 'minimized');
    addTask(win);
    if (body.classList.contains('wm')) place(win);
    focus(win);
    var target = section ? document.getElementById(section) : win;
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function restore(win) { win.classList.remove('minimized'); focus(win); }
  function minimize(win) {
    win.classList.add('minimized');
    win.classList.remove('active-win');
    focus(topVisible());
  }
  function close(win) {
    win.classList.add('closed');
    win.classList.remove('active-win', 'maximized');
    var t = taskFor(win);
    if (t) t.remove();
    focus(topVisible());
  }
  function toggleMax(win) {
    if (!body.classList.contains('wm')) return;
    win.classList.toggle('maximized');
    win.querySelector('[data-action="max"]').setAttribute('aria-label',
      win.classList.contains('maximized') ? 'Restore' : 'Maximize');
    focus(win);
  }

  windows.forEach(function (win) {
    if (!win.classList.contains('closed')) addTask(win);
    win.addEventListener('pointerdown', function () { focus(win); });
    win.querySelector('.title-bar-controls').addEventListener('click', function (e) {
      var a = e.target.dataset.action;
      if (a === 'min') minimize(win);
      else if (a === 'max') toggleMax(win);
      else if (a === 'close') close(win);
    });
    win.querySelector('.title-bar').addEventListener('dblclick', function (e) {
      if (!e.target.closest('button')) toggleMax(win);
    });
    dragify(win);
  });

  // Links that open windows (desktop icons, start menu)
  document.querySelectorAll('[data-open]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      closeStart();
      open(document.getElementById(a.dataset.open), a.dataset.section);
    });
  });

  // Desktop icon selection (click on empty desktop clears it)
  document.querySelectorAll('.icon').forEach(function (icon) {
    icon.addEventListener('pointerdown', function () {
      document.querySelectorAll('.icon.selected').forEach(function (i) { i.classList.remove('selected'); });
      icon.classList.add('selected');
    });
  });
  desktop.addEventListener('pointerdown', function (e) {
    if (e.target === desktop || e.target.classList.contains('icons')) {
      document.querySelectorAll('.icon.selected').forEach(function (i) { i.classList.remove('selected'); });
      focus(null);
    }
  });

  // ---------- Dragging ----------
  function dragify(win) {
    var bar = win.querySelector('.title-bar');
    var sx, sy, ox, oy, dragging = false;
    bar.addEventListener('pointerdown', function (e) {
      if (!body.classList.contains('wm') || win.classList.contains('maximized')) return;
      if (e.button !== 0 || e.target.closest('button')) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      ox = win.offsetLeft; oy = win.offsetTop;
      bar.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    bar.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var maxX = desktop.clientWidth - 60, maxY = desktop.clientHeight - 20;
      userMoved = true;
      win.style.left = Math.min(maxX, Math.max(60 - win.offsetWidth, ox + e.clientX - sx)) + 'px';
      win.style.top = Math.min(maxY, Math.max(0, oy + e.clientY - sy)) + 'px';
    });
    function end() { dragging = false; }
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  }

  // ---------- Layout ----------
  var ICON_COL = 96;
  var userMoved = false;

  function place(win) {
    if (win.dataset.placed) return;
    win.dataset.placed = '1';
    var W = desktop.clientWidth, H = desktop.clientHeight;
    var room = W - ICON_COL - 12;
    var w = Math.min(1280, room);
    setBox(win, ICON_COL + Math.round((room - w) / 2), 12, w, H - 24);
  }
  function setBox(win, x, y, w, h) {
    win.style.left = x + 'px';
    win.style.top = y + 'px';
    win.style.width = w + 'px';
    win.style.height = h == null ? '' : h + 'px';
    // Remember the size we chose, so we can tell later if the user resized it.
    win.dataset.w = win.offsetWidth;
    win.dataset.h = h == null ? '' : win.offsetHeight;
  }

  // Has the visitor dragged or resized any window since our last layout?
  function userArranged() {
    if (userMoved) return true;
    return windows.some(function (win) {
      if (!win.dataset.w || win.classList.contains('closed') || win.classList.contains('minimized')) return false;
      if (Math.abs(win.offsetWidth - win.dataset.w) > 2) return true;
      return win.dataset.h !== '' && Math.abs(win.offsetHeight - win.dataset.h) > 2;
    });
  }

  function layoutWindows() {
    windows.forEach(function (win) {
      delete win.dataset.placed;
      ['left', 'top', 'width', 'height'].forEach(function (p) { win.style[p] = ''; });
    });
    if (!body.classList.contains('wm')) return;
    windows.forEach(function (w) {
      if (!w.classList.contains('closed')) place(w);
    });
  }

  // Keep hand-arranged windows inside the desktop: move them in and shrink if needed.
  function fitWindows() {
    var W = desktop.clientWidth, H = desktop.clientHeight;
    windows.forEach(function (win) {
      if (win.classList.contains('closed') || win.classList.contains('maximized')) return;
      if (win.offsetWidth > W - 8) win.style.width = (W - 8) + 'px';
      if (win.offsetHeight > H - 8) win.style.height = (H - 8) + 'px';
      var maxX = W - win.offsetWidth, maxY = H - win.offsetHeight;
      if (win.offsetLeft > maxX) win.style.left = Math.max(0, maxX) + 'px';
      if (win.offsetTop > maxY) win.style.top = Math.max(0, maxY) + 'px';
    });
  }

  function applyMode() {
    var wm = wide.matches;
    body.classList.toggle('wm', wm);
    userMoved = false;
    if (!wm) windows.forEach(function (win) { win.classList.remove('maximized'); });
    layoutWindows();
    focus(windows[0]);
  }
  if (wide.addEventListener) wide.addEventListener('change', applyMode);
  else wide.addListener(applyMode);
  applyMode();
  // Fonts and the photo can change the About window's height: lay out again once loaded.
  window.addEventListener('load', function () { if (!userMoved) applyMode(); });

  // Follow browser window size changes: re-tile the windows, unless the visitor
  // has arranged them by hand, in which case just keep them on screen.
  var resizeFrame = 0;
  window.addEventListener('resize', function () {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(function () {
      if (!body.classList.contains('wm')) return;
      if (userArranged()) fitWindows();
      else layoutWindows();
    });
  });

  // ---------- Browser chrome ----------
  var urlField = document.getElementById('address-url');
  var statusText = document.getElementById('status-text');
  var throbber = document.querySelector('.throbber');
  if (location.protocol.indexOf('http') === 0) urlField.textContent = location.origin + location.pathname;

  function reload() {
    if (throbber) throbber.classList.add('busy');
    statusText.textContent = 'Opening page ' + urlField.textContent + '...';
    setTimeout(function () { location.reload(); }, 450);
  }
  document.getElementById('tool-refresh').addEventListener('click', reload);
  document.getElementById('tool-go').addEventListener('click', reload);
  document.getElementById('tool-home').addEventListener('click', function () {
    document.querySelectorAll('.explorer-inner, .webview, .list').forEach(function (el) { el.scrollTop = 0; });
    if (!body.classList.contains('wm')) document.getElementById('home').scrollIntoView({ behavior: 'smooth' });
  });

  // Like an old browser: show a link's address in the status bar while hovering it.
  var page = document.querySelector('.explorer-inner');
  page.addEventListener('mouseover', function (e) {
    var a = e.target.closest('a[href]');
    if (a) statusText.textContent = a.href.replace(/^mailto:/, 'mailto:');
  });
  page.addEventListener('mouseout', function (e) {
    if (e.target.closest('a[href]')) statusText.textContent = 'Done';
  });

  // ---------- Start menu ----------
  function openStart() {
    startMenu.hidden = false;
    startBtn.setAttribute('aria-expanded', 'true');
    var first = startMenu.querySelector('a');
    if (first) first.focus();
  }
  function closeStart() {
    startMenu.hidden = true;
    startBtn.setAttribute('aria-expanded', 'false');
  }
  startBtn.addEventListener('click', function () {
    if (startMenu.hidden) openStart(); else closeStart();
  });
  document.addEventListener('pointerdown', function (e) {
    if (!startMenu.hidden && !startMenu.contains(e.target) && !startBtn.contains(e.target)) closeStart();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !startMenu.hidden) { closeStart(); startBtn.focus(); }
    if (!startMenu.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      var items = Array.prototype.slice.call(startMenu.querySelectorAll('a'));
      var i = items.indexOf(document.activeElement);
      i = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[i].focus();
      e.preventDefault();
    }
  });

  // ---------- Shut down ----------
  document.getElementById('shutdown-item').addEventListener('click', function (e) {
    e.preventDefault();
    closeStart();
    shutdown.hidden = false;
  });
  function wake() { shutdown.hidden = true; }
  shutdown.addEventListener('click', wake);
  document.addEventListener('keydown', function () { if (!shutdown.hidden) wake(); });
})();
