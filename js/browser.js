// Browser-window chrome: toolbar buttons, address bar, and link addresses in the status bar.
//
// Toolbar buttons declare what they do with data-tool:
//   back    -> previous page if it was on this site, otherwise data-href
//   home    -> go to data-href, or (without it) scroll the page back to the top
//   refresh -> reload the page (the Go button does the same)
export function initBrowser(win) {
  const urlField = win.querySelector('.address-url');
  const statusText = win.querySelector('.status-text');
  const throbber = win.querySelector('.throbber');
  const page = win.querySelector('.page-inner');

  // Show the real address; data-path lets a window show a sub-address such as "#blog".
  if (urlField && location.protocol.startsWith('http')) {
    urlField.textContent = location.origin + location.pathname + (urlField.dataset.path || '');
  }

  function busy(message) {
    if (throbber) throbber.classList.add('busy');
    if (statusText) statusText.textContent = message;
  }
  function navigate(href) {
    busy('Opening page ' + new URL(href, location.href).href + '...');
    setTimeout(() => { location.href = href; }, 300);
  }

  win.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const href = btn.dataset.href;
      switch (btn.dataset.tool) {
        case 'back': {
          const fromHere = document.referrer && new URL(document.referrer).origin === location.origin;
          if (fromHere && history.length > 1) history.back();
          else if (href) navigate(href);
          break;
        }
        case 'home':
          if (href) navigate(href);
          else win.querySelectorAll('.page-inner, .page-inner > *').forEach((el) => { el.scrollTop = 0; });
          if (!href && !document.body.classList.contains('wm')) win.scrollIntoView({ behavior: 'smooth' });
          break;
        case 'refresh':
          busy('Opening page ' + location.href + '...');
          setTimeout(() => location.reload(), 450);
          break;
      }
    });
  });

  // Like an old browser: show a link's address in the status bar while hovering it.
  if (page && statusText) {
    page.addEventListener('mouseover', (e) => {
      const a = e.target.closest('a[href]');
      if (a) statusText.textContent = a.href;
    });
    page.addEventListener('mouseout', (e) => {
      if (e.target.closest('a[href]')) statusText.textContent = 'Done';
    });
  }
}
