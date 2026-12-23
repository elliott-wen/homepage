// Desktop shortcuts. Clicking one selects it (blue highlight), like Windows.
import { Icon } from './Icon.jsx';

export function DesktopIcons({ links, selected, onSelect }) {
  const items = [
    { key: 'email', label: 'Email', icon: 'mail', href: links.email },
    { key: 'scholar', label: 'Google Scholar', icon: 'scholar', href: links.scholar },
    { key: 'github', label: 'GitHub', icon: 'globe', href: links.github },
  ];
  return (
    <nav class="icons" aria-label="Desktop">
      {items.map((it) => (
        <a key={it.key} class={`icon${selected === it.key ? ' selected' : ''}`} href={it.href}
          onPointerDown={() => onSelect(it.key)}>
          <Icon name={it.icon} /><span>{it.label}</span>
        </a>
      ))}
    </nav>
  );
}
