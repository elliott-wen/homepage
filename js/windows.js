// A tiny window manager: focus, minimize/maximize/close, dragging, taskbar buttons,
// and tiling the windows to fit the screen. Only active on wide screens (body.wm);
// on small screens windows simply stack in the page.

const ICON_COL = 96; // width reserved for the desktop icon column

export function initWindows({ desktop, tasks }) {
  const body = document.body;
  const wide = window.matchMedia('(min-width: 900px) and (min-height: 560px)');
  const windows = [...desktop.querySelectorAll('.window')];
  const isWM = () => body.classList.contains('wm');
  let zTop = 10;
  let userMoved = false;

  // ---------- Taskbar buttons ----------
  const taskFor = (win) => tasks.querySelector(`[data-win="${win.id}"]`);

  function addTask(win) {
    if (taskFor(win)) return;
    const b = document.createElement('button');
    b.className = 'task';
    b.dataset.win = win.id;
    b.innerHTML = win.querySelector('.title-bar-text svg').outerHTML + '<span></span>';
    b.querySelector('span').textContent = win.dataset.title;
    b.addEventListener('click', () => {
      if (win.classList.contains('minimized')) restore(win);
      else if (win.classList.contains('active-win')) minimize(win);
      else focus(win);
    });
    tasks.appendChild(b);
  }

  // ---------- Window state ----------
  function focus(win) {
    windows.forEach((w) => {
      const on = w === win;
      w.classList.toggle('active-win', on);
      w.classList.toggle('inactive', !on);
      const t = taskFor(w);
      if (t) t.classList.toggle('active', on && !w.classList.contains('minimized'));
    });
    if (win) win.style.zIndex = ++zTop;
  }

  function topVisible() {
    let best = null;
    windows.forEach((w) => {
      if (w.classList.contains('closed') || w.classList.contains('minimized')) return;
      if (!best || (+w.style.zIndex || 0) > (+best.style.zIndex || 0)) best = w;
    });
    return best;
  }

  function open(win, section) {
    const wasClosed = win.classList.contains('closed');
    win.classList.remove('closed', 'minimized');
    addTask(win);
    if (isWM() && wasClosed) {
      // Re-tile if the visitor hasn't arranged things by hand; otherwise just cascade it in.
      if (userArranged()) cascade(win); else layoutWindows();
    }
    focus(win);
    const target = section ? document.getElementById(section) : win;
    if (target && (section || !isWM())) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    const t = taskFor(win);
    if (t) t.remove();
    focus(topVisible());
  }
  function toggleMax(win) {
    if (!isWM()) return;
    win.classList.toggle('maximized');
    win.querySelector('[data-action="max"]').setAttribute('aria-label',
      win.classList.contains('maximized') ? 'Restore' : 'Maximize');
    focus(win);
  }

  windows.forEach((win) => {
    if (!win.classList.contains('closed')) addTask(win);
    win.addEventListener('pointerdown', () => focus(win));
    win.querySelector('.title-bar-controls').addEventListener('click', (e) => {
      const action = e.target.dataset.action;
      if (action === 'min') minimize(win);
      else if (action === 'max') toggleMax(win);
      else if (action === 'close') close(win);
    });
    win.querySelector('.title-bar').addEventListener('dblclick', (e) => {
      if (!e.target.closest('button')) toggleMax(win);
    });
    makeDraggable(win);
  });

  // Links that open windows: <a href="#blog" data-open="blog" [data-section="..."]>
  document.querySelectorAll('[data-open]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      open(document.getElementById(a.dataset.open), a.dataset.section);
    });
  });

  // Desktop icon selection; clicking empty desktop clears it.
  const clearSelection = () => document.querySelectorAll('.icon.selected').forEach((i) => i.classList.remove('selected'));
  document.querySelectorAll('.icon').forEach((icon) => {
    icon.addEventListener('pointerdown', () => { clearSelection(); icon.classList.add('selected'); });
  });
  desktop.addEventListener('pointerdown', (e) => {
    if (e.target === desktop || e.target.classList.contains('icons')) { clearSelection(); focus(null); }
  });

  // ---------- Dragging ----------
  function makeDraggable(win) {
    const bar = win.querySelector('.title-bar');
    let sx, sy, ox, oy, dragging = false;
    bar.addEventListener('pointerdown', (e) => {
      if (!isWM() || win.classList.contains('maximized')) return;
      if (e.button !== 0 || e.target.closest('button')) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      ox = win.offsetLeft; oy = win.offsetTop;
      bar.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    bar.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      userMoved = true;
      const maxX = desktop.clientWidth - 60, maxY = desktop.clientHeight - 20;
      win.style.left = Math.min(maxX, Math.max(60 - win.offsetWidth, ox + e.clientX - sx)) + 'px';
      win.style.top = Math.min(maxY, Math.max(0, oy + e.clientY - sy)) + 'px';
    });
    const end = () => { dragging = false; };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  }

  // ---------- Layout ----------
  // Open windows are tiled beside the icon column: two windows sit side by side
  // (equal halves) when there is room, otherwise one above the other.
  const GAP = 12;
  const isOpen = (w) => !w.classList.contains('closed');

  function tile() {
    const shown = windows.filter(isOpen);
    if (!shown.length) return;
    const W = desktop.clientWidth, H = desktop.clientHeight;
    const room = W - ICON_COL - GAP;
    const total = Math.min(room, 1600);
    const x = ICON_COL + Math.round((room - total) / 2);
    const fullH = H - 2 * GAP;
    const [first, second, ...rest] = shown;

    if (!second) {
      setBox(first, x, GAP, total, fullH);
    } else if (total >= 860) {
      const w1 = Math.round((total - GAP) / 2);
      setBox(first, x, GAP, w1, fullH);
      setBox(second, x + w1 + GAP, GAP, total - w1 - GAP, fullH);
    } else {
      const h1 = Math.round((fullH - GAP) / 2);
      setBox(first, x, GAP, total, h1);
      setBox(second, x, GAP + h1 + GAP, total, fullH - h1 - GAP);
    }
    rest.forEach(cascade);
  }

  // Put a window on top of the others, offset a little, at a modest size.
  function cascade(win) {
    const W = desktop.clientWidth, H = desktop.clientHeight;
    const w = Math.min(760, W - ICON_COL - 60), h = Math.min(560, H - 80);
    setBox(win, ICON_COL + Math.round((W - ICON_COL - w) / 2), 50, w, h);
  }
  function setBox(win, x, y, w, h) {
    Object.assign(win.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    // Remember the size we chose, so we can tell later if the visitor resized it.
    win.dataset.w = win.offsetWidth;
    win.dataset.h = win.offsetHeight;
  }

  // Has the visitor dragged or resized any window since the last layout?
  function userArranged() {
    if (userMoved) return true;
    return windows.some((win) => {
      if (!win.dataset.w || win.classList.contains('closed') || win.classList.contains('minimized')) return false;
      return Math.abs(win.offsetWidth - win.dataset.w) > 2 || Math.abs(win.offsetHeight - win.dataset.h) > 2;
    });
  }

  function layoutWindows() {
    windows.forEach((win) => {
      ['left', 'top', 'width', 'height'].forEach((p) => { win.style[p] = ''; });
    });
    if (isWM()) tile();
  }

  // Keep hand-arranged windows inside the desktop: move them in and shrink if needed.
  function fitWindows() {
    const W = desktop.clientWidth, H = desktop.clientHeight;
    windows.forEach((win) => {
      if (win.classList.contains('closed') || win.classList.contains('maximized')) return;
      if (win.offsetWidth > W - 8) win.style.width = (W - 8) + 'px';
      if (win.offsetHeight > H - 8) win.style.height = (H - 8) + 'px';
      const maxX = W - win.offsetWidth, maxY = H - win.offsetHeight;
      if (win.offsetLeft > maxX) win.style.left = Math.max(0, maxX) + 'px';
      if (win.offsetTop > maxY) win.style.top = Math.max(0, maxY) + 'px';
    });
  }

  function applyMode() {
    const wm = wide.matches;
    body.classList.toggle('wm', wm);
    userMoved = false;
    if (!wm) windows.forEach((win) => win.classList.remove('maximized'));
    layoutWindows();
    focus(windows[0]);
  }
  wide.addEventListener('change', applyMode);
  applyMode();
  // Fonts and the photo can change sizes: lay out again once everything has loaded.
  window.addEventListener('load', () => { if (!userMoved) applyMode(); });

  // Follow browser size changes: re-tile, unless the visitor arranged windows by hand.
  let frame = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!isWM()) return;
      if (userArranged()) fitWindows(); else layoutWindows();
    });
  });

  // A link to #blog (etc.) opens that window on arrival.
  const fromHash = location.hash && document.getElementById(location.hash.slice(1));
  if (fromHash && fromHash.classList.contains('window')) open(fromHash);

  return { open };
}
