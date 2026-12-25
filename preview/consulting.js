// Consulting page: every "15 min" link opens the site's Calendly dialog (same behaviour as the contact page).
// Without JS, or without <dialog> support, the links simply open Calendly in a new tab.
const dialog = document.querySelector('#call-calendar');
if (dialog && typeof dialog.showModal === 'function') {
  const body = dialog.querySelector('.calendar-body');
  const status = body.querySelector('.calendar-status');
  const closer = dialog.querySelector('.calendar-close');
  let trigger = null;
  for (const link of document.querySelectorAll('a[data-call]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', 'call-calendar');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return;
      const url = new URL(link.href);
      url.searchParams.set('embed_domain', location.host);
      url.searchParams.set('embed_type', 'Inline');
      url.searchParams.set('locale', document.documentElement.lang);
      try { dialog.showModal(); } catch { return; }
      event.preventDefault();
      trigger = link;
      status.hidden = false;
      const frame = document.createElement('iframe');
      frame.title = 'Calendly — ' + dialog.querySelector('h2').textContent;
      frame.referrerPolicy = 'no-referrer';
      frame.addEventListener('load', () => { if (frame.isConnected) status.hidden = true; }, { once: true });
      frame.src = url.href;
      body.append(frame);
      closer.focus({ preventScroll: true });
    });
  }
  closer.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    body.querySelector('iframe')?.remove();
    trigger?.focus({ preventScroll: true });
  });
}

