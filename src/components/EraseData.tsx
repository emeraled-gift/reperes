import { useEffect, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Trash2 } from 'lucide-react';

export interface EraseStrings {
  button: string;
  title: string;
  body: string;
  confirm: string;
  cancel: string;
  done: string;
  error: string;
}

interface Props {
  strings: EraseStrings;
}

export default function EraseData({ strings }: Props) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    document.documentElement.dataset.enhanced = 'true';
  }, []);

  const erase = () => {
    try {
      const keys = Object.keys(window.localStorage).filter((key) =>
        key.startsWith('reperes.'),
      );
      for (const key of keys) window.localStorage.removeItem(key);
      setStatus(strings.done);
    } catch {
      setStatus(strings.error);
    }
    setOpen(false);
  };

  return (
    <div className="erase-data" data-erase>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger className="btn btn-ghost">
          <Trash2 size={18} strokeWidth={1.8} aria-hidden="true" />
          <span>{strings.button}</span>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Popup className="dialog-popup">
            <Dialog.Title className="dialog-title">{strings.title}</Dialog.Title>
            <Dialog.Description className="dialog-description">
              {strings.body}
            </Dialog.Description>
            <div className="dialog-actions">
              <Dialog.Close className="btn btn-ghost">{strings.cancel}</Dialog.Close>
              <button type="button" className="btn btn-urgent" onClick={erase}>
                {strings.confirm}
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
      <p className="erase-status" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
