import { SAFETY_EXPIRY_DAYS, STORAGE_KEYS } from '../lib/constants';

interface StoredPlan {
  checked: string[];
  expiry: boolean;
  savedAt: string;
  expiresAt: string | null;
}

const DAY = 24 * 60 * 60 * 1000;

export function initSafetyPlan(): void {
  const root = document.querySelector<HTMLElement>('[data-safety-plan]');
  if (!root) return;
  document.documentElement.dataset.enhanced = 'true';

  const boxes = Array.from(
    root.querySelectorAll<HTMLInputElement>('[data-safety-item]'),
  );
  const expiry = root.querySelector<HTMLInputElement>('[data-safety-expiry]');
  const status = root.querySelector<HTMLElement>('[data-safety-status]');
  const print = root.querySelector<HTMLButtonElement>('[data-safety-print]');
  const open = root.querySelector<HTMLButtonElement>('[data-safety-erase-open]');
  const dialog = root.querySelector<HTMLDialogElement>('[data-safety-dialog]');
  const confirm = root.querySelector<HTMLButtonElement>('[data-safety-erase-confirm]');
  if (!expiry || !status || !dialog) return;

  let expiresAt: string | null = null;
  const setStatus = (text: string | undefined) => {
    status.textContent = text ?? '';
  };
  const valid = new Set(boxes.map((box) => box.value));

  const save = () => {
    const checked = boxes.filter((box) => box.checked).map((box) => box.value);
    try {
      if (!checked.length && !expiry.checked) {
        window.localStorage.removeItem(STORAGE_KEYS.safety);
        setStatus(root.dataset.notSaved);
        return;
      }
      const nextExpiry = expiry.checked
        ? expiresAt ?? new Date(Date.now() + SAFETY_EXPIRY_DAYS * DAY).toISOString()
        : null;
      if (expiry.checked && !expiresAt) expiresAt = nextExpiry;
      const payload: StoredPlan = {
        checked,
        expiry: expiry.checked,
        savedAt: new Date().toISOString(),
        expiresAt: nextExpiry,
      };
      window.localStorage.setItem(STORAGE_KEYS.safety, JSON.stringify(payload));
      setStatus(root.dataset.saved);
    } catch {
      setStatus(root.dataset.storageError);
    }
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.safety);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredPlan>;
      const storedExpiry =
        typeof parsed.expiresAt === 'string' ? parsed.expiresAt : null;
      if (storedExpiry && Date.parse(storedExpiry) < Date.now()) {
        window.localStorage.removeItem(STORAGE_KEYS.safety);
        setStatus(root.dataset.notSaved);
      } else {
        const checked = new Set(
          Array.isArray(parsed.checked)
            ? parsed.checked.filter((id) => typeof id === 'string' && valid.has(id))
            : [],
        );
        boxes.forEach((box) => {
          box.checked = checked.has(box.value);
        });
        expiry.checked = Boolean(parsed.expiry);
        expiresAt = storedExpiry;
        setStatus(root.dataset.saved);
      }
    } else {
      setStatus(root.dataset.notSaved);
    }
  } catch {
    setStatus(root.dataset.storageError);
  }

  boxes.forEach((box) => box.addEventListener('change', save));
  expiry.addEventListener('change', () => {
    expiresAt = expiry.checked
      ? new Date(Date.now() + SAFETY_EXPIRY_DAYS * DAY).toISOString()
      : null;
    save();
  });

  print?.addEventListener('click', () => window.print());
  open?.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('close', () => open?.focus());

  confirm?.addEventListener('click', () => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.safety);
    } catch {
      // The in-memory plan is still cleared below.
    }
    boxes.forEach((box) => {
      box.checked = false;
    });
    expiry.checked = false;
    expiresAt = null;
    dialog.close();
    setStatus(root.dataset.erased);
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
