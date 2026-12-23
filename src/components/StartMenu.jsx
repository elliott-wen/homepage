// Start menu: Programs and Documents submenus, and Shut Down.
// Mouse: hover opens submenus. Touch: tap toggles them. Keyboard: arrows, Right/Left, Esc.
import { useState, useEffect, useRef } from 'preact/hooks';
import { Icon } from './Icon.jsx';

function Sub({ name, icon, label, sub, setSub, children }) {
  return (
    <li class={`has-sub${sub === name ? ' open' : ''}`} data-sub={name}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setSub(name); }}>
      <a role="menuitem" href="#" aria-haspopup="menu" aria-expanded={String(sub === name)}
        onClick={(e) => { e.preventDefault(); setSub(sub === name ? null : name); }}>
        <Icon name={icon} /><span>{label}</span>
      </a>
      <ul class="submenu" role="menu" aria-label={name}>{children}</ul>
    </li>
  );
}

function Item({ icon, label, href = '#', onClick, close, setSub }) {
  return (
    <li onPointerEnter={(e) => { if (setSub && e.pointerType === 'mouse') setSub(null); }}>
      <a role="menuitem" href={href} onClick={(e) => { if (onClick) { e.preventDefault(); onClick(); } close(); }}>
        <Icon name={icon} /><span>{label}</span>
      </a>
    </li>
  );
}

export function StartMenu({ open, onClose, links, hasBlog, onNavigate, onShutdown }) {
  const ref = useRef(null);
  const [sub, setSub] = useState(null); // 'programs' | 'documents' | null
  const close = () => { setSub(null); onClose(); };

  useEffect(() => {
    if (!open) { setSub(null); return; }
    ref.current.querySelector('a').focus();
    const outside = (e) => {
      if (!ref.current.contains(e.target) && !e.target.closest('#start-button')) close();
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const onKeyDown = (e) => {
    const current = document.activeElement;
    const inSub = current.closest('.submenu');
    const parent = current.parentElement;
    if (e.key === 'Escape') {
      if (inSub) { setSub(null); inSub.parentElement.firstElementChild.focus(); }
      else { close(); document.getElementById('start-button').focus(); }
    } else if (e.key === 'ArrowRight' && parent.classList.contains('has-sub')) {
      setSub(parent.dataset.sub);
      requestAnimationFrame(() => parent.querySelector('.submenu a').focus());
    } else if (e.key === 'ArrowLeft' && inSub) {
      setSub(null);
      inSub.parentElement.firstElementChild.focus();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const items = [...(inSub || ref.current.querySelector(':scope > ul')).querySelectorAll(':scope > li > a')];
      let i = items.indexOf(current);
      i = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[i].focus();
    } else return;
    e.preventDefault();
  };

  const subProps = { sub, setSub };
  return (
    <div class="start-menu" id="start-menu" role="menu" aria-label="Start menu" hidden={!open} ref={ref} onKeyDown={onKeyDown}>
      <div class="start-banner" aria-hidden="true"><span><b>Elliott</b>Wen</span></div>
      <ul>
        <Sub name="programs" icon="programs" label={<><u>P</u>rograms</>} {...subProps}>
          <Item icon="mail" label="Email" href={links.email} close={close} />
          <Item icon="scholar" label="Google Scholar" href={links.scholar} close={close} />
          <Item icon="globe" label="GitHub" href={links.github} close={close} />
        </Sub>
        <Sub name="documents" icon="documents" label={<><u>D</u>ocuments</>} {...subProps}>
          <Item icon="folder" label="Publications" href="#publications" onClick={() => onNavigate('publications')} close={close} />
          {hasBlog && <Item icon="notepad" label="Blog" href="#blog" onClick={() => onNavigate('blog')} close={close} />}
        </Sub>
        <li class="sep" role="separator" />
        <Item icon="shutdown" label={<>Sh<u>u</u>t Down...</>} onClick={onShutdown} close={close} setSub={setSub} />
      </ul>
    </div>
  );
}
