// Window manager: focus, minimize/maximize/close, dragging, and tiling windows to fit
// the screen. Only active on wide screens ("wm" mode); on small screens windows simply
// stack in the page. Windows the visitor has moved or resized are left where they are.
import { useState, useEffect, useRef, useCallback } from 'preact/hooks';

const ICON_COL = 96; // width reserved for the desktop icon column
const GAP = 12;
const WIDE = '(min-width: 900px) and (min-height: 560px)';

const initialState = (ids) =>
  Object.fromEntries(ids.map((id, i) => [id, { closed: false, minimized: false, maximized: false, z: 10 + i, box: null }]));

export function useWindowManager(ids) {
  const desktopRef = useRef(null);
  const nodes = useRef({});       // id -> DOM node
  const laidOut = useRef({});     // id -> size we last gave it
  const userMoved = useRef(false);
  const zTop = useRef(10 + ids.length);
  const [wm, setWm] = useState(false);
  const [wins, setWins] = useState(() => initialState(ids));
  const [active, setActive] = useState(ids[0]);

  const patch = (id, p) => setWins((s) => ({ ...s, [id]: { ...s[id], ...p } }));

  // Open windows side by side (equal halves) when there is room, otherwise stacked.
  const tile = useCallback((s) => {
    const el = desktopRef.current;
    if (!el) return s;
    const W = el.clientWidth, H = el.clientHeight;
    const room = W - ICON_COL - GAP;
    const total = Math.min(room, 1600);
    const x = ICON_COL + Math.round((room - total) / 2);
    const fullH = H - 2 * GAP;
    const shown = ids.filter((id) => !s[id].closed);
    const boxes = [];
    if (shown.length === 1) boxes.push([x, GAP, total, fullH]);
    else if (shown.length > 1 && total >= 860) {
      const w1 = Math.round((total - GAP) / 2);
      boxes.push([x, GAP, w1, fullH], [x + w1 + GAP, GAP, total - w1 - GAP, fullH]);
    } else if (shown.length > 1) {
      const h1 = Math.round((fullH - GAP) / 2);
      boxes.push([x, GAP, total, h1], [x, GAP + h1 + GAP, total, fullH - h1 - GAP]);
    }
    const next = { ...s };
    shown.forEach((id, i) => {
      const [bx, by, bw, bh] = boxes[i] || [ICON_COL + 40 + 30 * i, 50 + 30 * i, Math.min(760, room - 60), Math.min(560, H - 80)];
      next[id] = { ...next[id], box: { x: bx, y: by, w: bw, h: bh } };
      laidOut.current[id] = { w: bw, h: bh };
    });
    return next;
  }, [ids]);

  // Has the visitor dragged or resized (bottom-right corner) any window?
  const userArranged = () =>
    userMoved.current ||
    ids.some((id) => {
      const el = nodes.current[id], size = laidOut.current[id];
      return el && size && el.offsetParent && (Math.abs(el.offsetWidth - size.w) > 2 || Math.abs(el.offsetHeight - size.h) > 2);
    });

  // Keep hand-arranged windows on screen, shrinking them if the browser got smaller.
  const fit = () => setWins((s) => {
    const el = desktopRef.current;
    const next = { ...s };
    for (const id of ids) {
      const node = nodes.current[id];
      if (!node || s[id].closed || s[id].maximized) continue;
      const w = Math.min(node.offsetWidth, el.clientWidth - 8), h = Math.min(node.offsetHeight, el.clientHeight - 8);
      const x = Math.max(0, Math.min(node.offsetLeft, el.clientWidth - w)), y = Math.max(0, Math.min(node.offsetTop, el.clientHeight - h));
      next[id] = { ...s[id], box: { x, y, w, h } };
    }
    return next;
  });

  // Switch between window-manager mode and the stacked layout.
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const apply = () => {
      document.body.classList.toggle('wm', mq.matches);
      setWm(mq.matches);
      userMoved.current = false;
      setWins((s) => {
        const reset = Object.fromEntries(Object.entries(s).map(([id, w]) => [id, { ...w, box: null, maximized: mq.matches && w.maximized }]));
        return mq.matches ? tile(reset) : reset;
      });
    };
    apply();
    mq.addEventListener('change', apply);
    const onLoad = () => { if (mq.matches && !userMoved.current) setWins(tile); };
    window.addEventListener('load', onLoad);
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!mq.matches) return;
        if (userArranged()) fit(); else setWins(tile);
      });
    };
    window.addEventListener('resize', onResize);
    return () => {
      mq.removeEventListener('change', apply);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('resize', onResize);
    };
  }, [tile]);

  // ---------- Actions ----------
  const focus = (id) => {
    setActive(id);
    if (id) patch(id, { z: ++zTop.current });
  };
  const topVisible = (s, except) =>
    ids.filter((id) => id !== except && !s[id].closed && !s[id].minimized).sort((a, b) => s[b].z - s[a].z)[0] || null;

  const minimize = (id) => setWins((s) => { setActive(topVisible(s, id)); return { ...s, [id]: { ...s[id], minimized: true } }; });
  const restore = (id) => { patch(id, { minimized: false }); focus(id); };
  const close = (id) => setWins((s) => { setActive(topVisible(s, id)); return { ...s, [id]: { ...s[id], closed: true, maximized: false } }; });
  const open = (id) => {
    setWins((s) => {
      if (!s[id].closed && !s[id].minimized) return s;
      const next = { ...s, [id]: { ...s[id], closed: false, minimized: false } };
      return wm && s[id].closed && !userArranged() ? tile(next) : next;
    });
    focus(id);
  };
  const toggleMax = (id) => { if (wm) { setWins((s) => ({ ...s, [id]: { ...s[id], maximized: !s[id].maximized } })); focus(id); } };

  // Drag a window by its title bar.
  const drag = useRef(null);
  const dragHandlers = (id) => ({
    onPointerDown: (e) => {
      const w = wins[id];
      if (!wm || w.maximized || e.button !== 0 || e.target.closest('button')) return;
      const node = nodes.current[id];
      drag.current = { id, sx: e.clientX, sy: e.clientY, ox: node.offsetLeft, oy: node.offsetTop, w: node.offsetWidth, h: node.offsetHeight };
      e.currentTarget.setPointerCapture(e.pointerId);
      e.preventDefault();
    },
    onPointerMove: (e) => {
      const d = drag.current;
      if (!d || d.id !== id) return;
      userMoved.current = true;
      const el = desktopRef.current;
      const x = Math.min(el.clientWidth - 60, Math.max(60 - d.w, d.ox + e.clientX - d.sx));
      const y = Math.min(el.clientHeight - 20, Math.max(0, d.oy + e.clientY - d.sy));
      patch(id, { box: { x, y, w: d.w, h: d.h } });
    },
    onPointerUp: () => { drag.current = null; },
    onPointerCancel: () => { drag.current = null; },
  });

  return {
    desktopRef, wm, wins, active,
    register: (id) => (el) => { nodes.current[id] = el; },
    focus, minimize, restore, close, open, toggleMax, dragHandlers,
  };
}
