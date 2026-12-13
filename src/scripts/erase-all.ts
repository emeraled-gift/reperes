export function initEraseAll(): void {
  const root = document.querySelector<HTMLElement>('[data-erase]');
  if (!root) return;
  document.documentElement.dataset.enhanced = 'true';

  const open = root.querySelector<HTMLButtonElement>('[data-erase-open]');
  const dialog = root.querySelector<HTMLDialogElement>('[data-erase-dialog]');
  const confirm = root.querySelector<HTMLButtonElement>('[data-erase-confirm]');
  const status = root.querySelector<HTMLElement>('[data-erase-status]');
  if (!open || !dialog || !confirm || !status) return;

  open.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('close', () => open.focus());

  confirm.addEventListener('click', () => {
    try {
      const keys = Object.keys(window.localStorage).filter((key) =>
        key.startsWith('reperes.'),
      );
      for (const key of keys) window.localStorage.removeItem(key);
      status.textContent = root.dataset.done ?? '';
    } catch {
      status.textContent = root.dataset.error ?? '';
    }
    dialog.close();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
