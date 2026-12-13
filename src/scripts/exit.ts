import { EXIT_SESSION_KEY } from '../lib/constants';

let initialised = false;

function neutralise(): void {
  const button = document.querySelector<HTMLAnchorElement>('[data-exit]');
  const title = button?.dataset.neutralTitle;
  const icon = button?.dataset.neutralIcon ?? '/favicon-neutral.svg';

  try {
    window.sessionStorage.setItem(EXIT_SESSION_KEY, new Date().toISOString());
  } catch {
    // Navigation still proceeds if session storage is unavailable.
  }

  if (title) document.title = title;

  const icons = document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]');
  icons.forEach((link) => {
    if (link.href.endsWith(icon)) return;
    link.href = icon;
  });

  // replace, never push: the back button cannot return to the app.
  window.location.replace('/sortie/');
}

export function initQuickExit(): void {
  if (initialised) return;
  initialised = true;
  document.documentElement.dataset.enhanced = 'true';

  const button = document.querySelector<HTMLAnchorElement>('[data-exit]');
  if (button) {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      neutralise();
    });
  }

  let lastEscape = 0;
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || event.repeat) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const now = Date.now();
      if (now - lastEscape <= 600) {
        neutralise();
        return;
      }
      lastEscape = now;
    },
    { passive: true },
  );
}
