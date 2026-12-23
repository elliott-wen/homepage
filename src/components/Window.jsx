// A window frame: title bar (drag, double-click to maximize) and caption buttons.
import { Icon } from './Icon.jsx';

export function Window({ id, title, icon, wm, children, className = '' }) {
  const s = wm.wins[id];
  const classes = ['window', className,
    s.closed && 'closed', s.minimized && 'minimized', s.maximized && 'maximized',
    wm.active !== id && 'inactive'].filter(Boolean).join(' ');
  const style = { zIndex: s.z };
  if (wm.wm && s.box) Object.assign(style, { left: s.box.x + 'px', top: s.box.y + 'px', width: s.box.w + 'px', height: s.box.h + 'px' });

  return (
    <section class={classes} id={id} style={style} ref={wm.register(id)}
      aria-labelledby={`${id}-title`} onPointerDown={() => wm.active !== id && wm.focus(id)}>
      <div class="title-bar" {...wm.dragHandlers(id)}
        onDblClick={(e) => { if (!e.target.closest('button')) wm.toggleMax(id); }}>
        <div class="title-bar-text"><Icon name={icon} /><h1 id={`${id}-title`}>{title}</h1></div>
        <div class="title-bar-controls">
          <button data-action="min" aria-label="Minimize" onClick={() => wm.minimize(id)} />
          <button data-action="max" aria-label={s.maximized ? 'Restore' : 'Maximize'} onClick={() => wm.toggleMax(id)} />
          <button data-action="close" aria-label="Close" onClick={() => wm.close(id)} />
        </div>
      </div>
      {children}
    </section>
  );
}
