// Taskbar clock: time in the tray, full date as a tooltip.
import { useState, useEffect } from 'preact/hooks';

export function Clock() {
  const [now, setNow] = useState(null); // filled in after loading, so pre-rendered pages match
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);
  return (
    <span class="clock"
      title={now ? now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : undefined}>
      {now ? now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''}
    </span>
  );
}
