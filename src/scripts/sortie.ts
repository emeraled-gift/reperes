/** Normalises the neutral page URL. No app information is written to history. */
export function initNeutralPage(): void {
  try {
    window.history.replaceState(null, '', '/sortie/');
  } catch {
    // If the browser refuses, the visible page is already neutral.
  }
}
