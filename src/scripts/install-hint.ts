import { STORAGE_KEYS } from '../lib/constants';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type IosNavigator = Navigator & { standalone?: boolean };

function writePreference(value: 'shown' | 'dismissed' | 'installed'): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.install, value);
  } catch {
    // Storage can be blocked. The hint still works for this page view.
  }
}

export function initInstallHint(): void {
  const hint = document.querySelector<HTMLElement>('[data-install-hint]');
  if (!hint) return;

  // If local storage is unavailable we cannot honour "once", so do not nag.
  try {
    if (window.localStorage.getItem(STORAGE_KEYS.install) !== null) return;
  } catch {
    return;
  }

  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as IosNavigator).standalone === true ||
    window.location.pathname.startsWith('/sortie') ||
    window.location.pathname.startsWith('/print');

  if (standalone) return;
  if (!window.matchMedia('(max-width: 767px)').matches) return;

  const accept = hint.querySelector<HTMLButtonElement>('[data-install-accept]');
  const dismiss = hint.querySelector<HTMLButtonElement>('[data-install-dismiss]');
  const close = hint.querySelector<HTMLButtonElement>('[data-install-close]');
  const iosText = hint.querySelector<HTMLElement>('[data-install-ios]');
  const genericText = hint.querySelector<HTMLElement>('[data-install-generic]');

  let deferred: BeforeInstallPromptEvent | null = null;
  let shown = false;

  const show = () => {
    if (shown) return;
    shown = true;
    hint.hidden = false;
    writePreference('shown');
  };

  const hide = (value: 'dismissed' | 'installed') => {
    hint.hidden = true;
    writePreference(value);
  };

  dismiss?.addEventListener('click', () => hide('dismissed'));
  close?.addEventListener('click', () => hide('dismissed'));

  accept?.addEventListener('click', async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    hide(choice.outcome === 'accepted' ? 'installed' : 'dismissed');
    deferred = null;
  });

  window.addEventListener('appinstalled', () => hide('installed'));

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event as BeforeInstallPromptEvent;
    if (iosText) iosText.hidden = true;
    if (genericText) genericText.hidden = true;
    if (accept) accept.hidden = false;
    window.setTimeout(show, 1200);
  });

  const isIos =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  if (isIos) {
    if (accept) accept.hidden = true;
    if (iosText) iosText.hidden = false;
    if (genericText) genericText.hidden = true;
    window.setTimeout(show, 1600);
    return;
  }

  // Some mobile browsers install without firing beforeinstallprompt.
  // Offer the menu instructions once on a phone-sized viewport.
  if (genericText) genericText.hidden = false;
  window.setTimeout(() => {
    if (!deferred) show();
  }, 3200);
}
