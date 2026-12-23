// "It's now safe to turn off your computer." Any click or key brings the desktop back.
import { useEffect } from 'preact/hooks';

export function Shutdown({ onWake }) {
  useEffect(() => {
    document.addEventListener('keydown', onWake);
    return () => document.removeEventListener('keydown', onWake);
  }, [onWake]);
  return (
    <div class="shutdown" onClick={onWake}>
      <p>It's now safe to turn off<br />your computer.</p>
      <small>(click anywhere to come back)</small>
    </div>
  );
}
