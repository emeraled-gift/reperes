/** Deep-links the printable tabs with #fiches-cartes, #fiches-grille, #fiches-consent. */
export function initFichesTabs(): void {
  const root = document.querySelector<HTMLElement>('[data-fiches-tabs]');
  if (!root) return;
  document.documentElement.dataset.enhanced = 'true';

  const radios = Array.from(root.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
  const details = root.closest('details');

  const applyHash = () => {
    const match = location.hash.match(/^#fiches-(cartes|grille|consent)$/);
    if (!match) return;
    const radio = radios.find((input) => input.value === match[1]);
    if (radio) radio.checked = true;
    if (details) details.open = true;
  };

  applyHash();
  window.addEventListener('hashchange', applyHash);
  radios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      history.replaceState(null, '', `#fiches-${radio.value}`);
    });
  });
}
