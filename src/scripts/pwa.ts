/**
 * Registers the service worker and surfaces a waiting update.
 * The user decides when to reload: a form is never wiped automatically.
 */
import { LEGACY_INSTALL_KEY } from '../lib/constants';

export function initPwaUpdate(): void {
  try {
    window.localStorage.removeItem(LEGACY_INSTALL_KEY);
  } catch {
    // Storage may be unavailable; there is nothing to purge.
  }

  const toast = document.querySelector<HTMLElement>('[data-pwa-toast]');
  if (!toast) return;

  const later = toast.querySelector<HTMLButtonElement>('[data-pwa-later]');
  const close = toast.querySelector<HTMLButtonElement>('[data-pwa-close]');
  const update = toast.querySelector<HTMLButtonElement>('[data-pwa-update]');

  const hide = () => {
    toast.hidden = true;
  };

  later?.addEventListener('click', hide);
  close?.addEventListener('click', hide);

  if (!import.meta.env.PROD) return;

  void import('virtual:pwa-register')
    .then(({ registerSW }) => {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          toast.hidden = false;
        },
      });

      update?.addEventListener('click', () => {
        void updateSW(true);
      });
    })
    .catch(() => {
      // The app still works online; no error UI is useful to the visitor.
    });
}
