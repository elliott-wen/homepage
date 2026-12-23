// Start menu (open/close, submenus, keyboard) and the "Shut Down..." screen.
export function initStartMenu({ button, menu, shutdown, shutdownItem }) {
  const subParents = [...menu.querySelectorAll('.has-sub')];

  function closeSubs(except) {
    subParents.forEach((li) => {
      if (li === except) return;
      li.classList.remove('open');
      li.firstElementChild.setAttribute('aria-expanded', 'false');
    });
  }
  function open() {
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    const first = menu.querySelector('a');
    if (first) first.focus();
  }
  function close() {
    closeSubs();
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
  }

  button.addEventListener('click', () => (menu.hidden ? open() : close()));

  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const parent = a.parentElement;
    if (parent.classList.contains('has-sub')) {
      // Programs / Documents: toggle the submenu (needed for touch and keyboard).
      e.preventDefault();
      const opening = !parent.classList.contains('open');
      closeSubs(parent);
      parent.classList.toggle('open', opening);
      a.setAttribute('aria-expanded', String(opening));
      if (opening) parent.querySelector('.submenu a').focus();
      return;
    }
    close(); // any real entry closes the menu (its own handler does the rest)
  });

  // Hovering a top-level entry closes the other submenu, like Windows.
  menu.querySelectorAll(':scope > ul > li').forEach((li) => {
    li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') closeSubs(li); });
  });

  document.addEventListener('pointerdown', (e) => {
    if (!menu.hidden && !menu.contains(e.target) && !button.contains(e.target)) close();
  });

  document.addEventListener('keydown', (e) => {
    if (menu.hidden) return;
    const current = document.activeElement;
    const inSub = current && current.closest('.submenu');
    if (e.key === 'Escape') {
      if (inSub) {
        const parent = inSub.parentElement;
        closeSubs();
        parent.firstElementChild.focus();
      } else { close(); button.focus(); }
      e.preventDefault();
      return;
    }
    if (e.key === 'ArrowRight' && current && current.parentElement.classList.contains('has-sub')) {
      current.click();
      e.preventDefault();
      return;
    }
    if (e.key === 'ArrowLeft' && inSub) {
      const parent = inSub.parentElement;
      closeSubs();
      parent.firstElementChild.focus();
      e.preventDefault();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      // Move within the list that has focus (top level or the open submenu).
      const list = inSub || menu.querySelector(':scope > ul');
      const items = [...list.querySelectorAll(':scope > li > a')];
      let i = items.indexOf(current);
      i = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[i].focus();
      e.preventDefault();
    }
  });

  // Shut down: the famous black screen. Any click or key brings the desktop back.
  shutdownItem.addEventListener('click', (e) => {
    e.preventDefault();
    shutdown.hidden = false;
  });
  const wake = () => { shutdown.hidden = true; };
  shutdown.addEventListener('click', wake);
  document.addEventListener('keydown', () => { if (!shutdown.hidden) wake(); });
}
