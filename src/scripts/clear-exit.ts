import { EXIT_SESSION_KEY } from '../lib/constants';

/** The only deliberate way to clear the exit marker. */
export function initClearExit(): void {
  const link = document.querySelector<HTMLAnchorElement>('[data-clear-exited]');
  link?.addEventListener('click', () => {
    try {
      window.sessionStorage.removeItem(EXIT_SESSION_KEY);
    } catch {
      // No marker can be cleared if storage is unavailable.
    }
  });
}
