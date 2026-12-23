// Taskbar: Start button, one button per open window, and the tray with the clock.
import { Icon } from './Icon.jsx';
import { Clock } from './Clock.jsx';

export function Taskbar({ wm, windows, startOpen, onStart }) {
  const onTask = (id) => {
    const s = wm.wins[id];
    if (s.minimized) wm.restore(id);
    else if (wm.active === id) wm.minimize(id);
    else wm.focus(id);
  };
  return (
    <footer class="taskbar">
      <button class="start-button" id="start-button" aria-haspopup="menu" aria-expanded={String(startOpen)}
        aria-controls="start-menu" onClick={onStart}>
        <Icon name="start" /><b>Start</b>
      </button>
      <span class="taskbar-divider" aria-hidden="true" />
      <div class="tasks">
        {windows.filter((w) => !wm.wins[w.id].closed).map((w) => (
          <button key={w.id} class={`task${wm.active === w.id && !wm.wins[w.id].minimized ? ' active' : ''}`}
            onClick={() => onTask(w.id)}>
            <Icon name={w.icon} /><span>{w.label}</span>
          </button>
        ))}
      </div>
      <div class="tray">
        <Icon name="net" />
        <Icon name="speaker" />
        <Clock />
      </div>
    </footer>
  );
}
