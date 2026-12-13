import { useEffect, useMemo, useState } from 'react';
import { Checkbox } from '@base-ui/react/checkbox';
import { Dialog } from '@base-ui/react/dialog';
import { Check, Printer, Trash2 } from 'lucide-react';
import { SAFETY_EXPIRY_DAYS, STORAGE_KEYS } from '../lib/constants';

export interface SafetyItem {
  id: string;
  label: string;
}

export interface SafetySection {
  id: string;
  title: string;
  intro: string;
  items: SafetyItem[];
}

export interface SafetyStrings {
  saveHint: string;
  expiryLabel: string;
  expiryHelp: string;
  printPlan: string;
  erase: string;
  eraseTitle: string;
  eraseBody: string;
  eraseConfirm: string;
  eraseCancel: string;
  erased: string;
  storageError: string;
  savedStatus: string;
  notSavedStatus: string;
  emergency: string;
}

interface Props {
  sections: SafetySection[];
  strings: SafetyStrings;
}

interface StoredPlan {
  checked: string[];
  expiry: boolean;
  savedAt: string;
  expiresAt: string | null;
}

const EXPIRY_MS = SAFETY_EXPIRY_DAYS * 24 * 60 * 60 * 1000;

export default function SafetyPlan({ sections, strings }: Props) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [expiry, setExpiry] = useState(false);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [liveMessage, setLiveMessage] = useState('');

  const validIds = useMemo(
    () => new Set(sections.flatMap((section) => section.items.map((item) => item.id))),
    [sections],
  );

  useEffect(() => {
    document.documentElement.dataset.enhanced = 'true';
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.safety);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredPlan>;
        const storedExpiry =
          typeof parsed.expiresAt === 'string' ? parsed.expiresAt : null;
        if (storedExpiry && Date.parse(storedExpiry) < Date.now()) {
          window.localStorage.removeItem(STORAGE_KEYS.safety);
        } else {
          const ids = Array.isArray(parsed.checked)
            ? parsed.checked.filter(
                (id): id is string => typeof id === 'string' && validIds.has(id),
              )
            : [];
          setChecked(Object.fromEntries(ids.map((id) => [id, true])));
          setExpiry(Boolean(parsed.expiry));
          setExpiresAt(storedExpiry);
        }
      }
    } catch {
      setStorageFailed(true);
    }
    setReady(true);
  }, [validIds]);

  useEffect(() => {
    if (!ready) return;
    const ids = Object.entries(checked)
      .filter(([, value]) => value)
      .map(([id]) => id);

    try {
      if (!ids.length && !expiry) {
        window.localStorage.removeItem(STORAGE_KEYS.safety);
        setStorageFailed(false);
        return;
      }
      const nextExpiry = expiry
        ? expiresAt ?? new Date(Date.now() + EXPIRY_MS).toISOString()
        : null;
      if (expiry && !expiresAt) setExpiresAt(nextExpiry);
      const payload: StoredPlan = {
        checked: ids,
        expiry,
        savedAt: new Date().toISOString(),
        expiresAt: nextExpiry,
      };
      window.localStorage.setItem(STORAGE_KEYS.safety, JSON.stringify(payload));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }, [checked, expiry, expiresAt, ready]);

  const toggleItem = (id: string, value: boolean) => {
    setChecked((current) => ({ ...current, [id]: value }));
    setLiveMessage('');
  };

  const toggleExpiry = (value: boolean) => {
    setExpiry(value);
    setExpiresAt(value ? new Date(Date.now() + EXPIRY_MS).toISOString() : null);
    setLiveMessage('');
  };

  const erasePlan = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.safety);
    } catch {
      // The in-memory plan is still cleared below.
    }
    setChecked({});
    setExpiry(false);
    setExpiresAt(null);
    setDialogOpen(false);
    setLiveMessage(strings.erased);
  };

  const hasPlan = expiry || Object.values(checked).some(Boolean);
  const statusMessage = storageFailed
    ? strings.storageError
    : liveMessage || (ready ? (hasPlan ? strings.savedStatus : strings.notSavedStatus) : '');

  return (
    <div className="safety-plan">
      <div className="plan-toolbar no-print">
        <p className="save-hint">{strings.saveHint}</p>
        <div className="plan-actions">
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
            <Printer size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>{strings.printPlan}</span>
          </button>

          <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
            <Dialog.Trigger className="btn btn-ghost">
              <Trash2 size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>{strings.erase}</span>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop className="dialog-backdrop" />
              <Dialog.Popup className="dialog-popup">
                <Dialog.Title className="dialog-title">{strings.eraseTitle}</Dialog.Title>
                <Dialog.Description className="dialog-description">
                  {strings.eraseBody}
                </Dialog.Description>
                <div className="dialog-actions">
                  <Dialog.Close className="btn btn-ghost">{strings.eraseCancel}</Dialog.Close>
                  <button type="button" className="btn btn-urgent" onClick={erasePlan}>
                    {strings.eraseConfirm}
                  </button>
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>

      <p
        className={`plan-status${storageFailed ? ' plan-status--error' : ''}`}
        role="status"
        aria-live="polite"
      >
        {statusMessage}
      </p>

      <div className="safety-sections">
        {sections.map((section) => (
          <section className="plan-section" key={section.id} aria-labelledby={`plan-${section.id}`}>
            <h2 id={`plan-${section.id}`}>{section.title}</h2>
            <p className="plan-intro">{section.intro}</p>
            <div className="plan-items">
              {section.items.map((item) => (
                <label className="check-row" key={item.id}>
                  <Checkbox.Root
                    className="check-box"
                    checked={Boolean(checked[item.id])}
                    onCheckedChange={(value) => toggleItem(item.id, value)}
                    aria-labelledby={`${item.id}-label`}
                  >
                    <Checkbox.Indicator className="check-indicator">
                      <Check size={16} strokeWidth={2.6} aria-hidden="true" />
                    </Checkbox.Indicator>
                  </Checkbox.Root>
                  <span id={`${item.id}-label`}>{item.label}</span>
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="expiry-block">
        <label className="check-row">
          <Checkbox.Root
            className="check-box"
            checked={expiry}
            onCheckedChange={toggleExpiry}
            aria-labelledby="expiry-label"
          >
            <Checkbox.Indicator className="check-indicator">
              <Check size={16} strokeWidth={2.6} aria-hidden="true" />
            </Checkbox.Indicator>
          </Checkbox.Root>
          <span id="expiry-label" className="expiry-copy">
            <strong>{strings.expiryLabel}</strong>
            <span className="expiry-help">{strings.expiryHelp}</span>
          </span>
        </label>
      </div>

      <p className="plan-emergency">{strings.emergency}</p>
    </div>
  );
}
