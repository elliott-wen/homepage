// A window dressed as a late-90s web browser: toolbar, address bar, page, status bar.
// While a link is hovered, the status bar shows its address, like old browsers did.
import { useState } from 'preact/hooks';
import { Window } from './Window.jsx';
import { Icon } from './Icon.jsx';

function Tool({ icon, label, onClick, disabled, className = '' }) {
  return (
    <button class={`tool ${className}`} disabled={disabled || !onClick} onClick={onClick}>
      <Icon name={icon} /><span>{label}</span>
    </button>
  );
}

export function BrowserWindow({ id, wm, title, address, busy, nav, pageRef, children }) {
  const [hover, setHover] = useState('');
  const status = hover || (busy ? `Opening page ${address}...` : 'Done');

  return (
    <Window id={id} wm={wm} title={`${title} - Web Browser`} icon="globe" className="browser">
      <div class="coolbar">
        <div class="band toolbar">
          <Tool icon="back" label="Back" onClick={nav.back} />
          <Tool icon="forward" label="Forward" onClick={nav.forward} />
          <Tool icon="stop" label="Stop" className="tool-stop" />
          <Tool icon="refresh" label="Refresh" onClick={nav.refresh} />
          <Tool icon="home" label="Home" onClick={nav.home} />
          <div class={`throbber${busy ? ' busy' : ''}`} aria-hidden="true"><Icon name="globe" /></div>
        </div>
        <div class="band address-bar">
          <span class="address-label">A<u>d</u>dress</span>
          <span class="address-field">
            <Icon name="page" /><span class="address-url">{address}</span><span class="address-drop" aria-hidden="true" />
          </span>
          <button class="go-button" onClick={nav.refresh}><Icon name="go" />Go</button>
        </div>
      </div>
      <div class="window-body page-area">
        <div class="page-inner sunken" ref={pageRef}
          onMouseOver={(e) => { const a = e.target.closest('a[href]'); if (a) setHover(a.href); }}
          onMouseOut={(e) => { if (e.target.closest('a[href]')) setHover(''); }}>
          {children}
        </div>
      </div>
      <div class="status-bar">
        <p class="status-bar-field"><Icon name="page" /><span class="status-text">{status}</span></p>
        <p class="status-bar-field status-bar-small">{'\u00a0'}</p>
        <p class="status-bar-field status-bar-zone"><Icon name="globe" />Internet</p>
      </div>
    </Window>
  );
}
