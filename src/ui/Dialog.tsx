import { X } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';

/** A modal dialog. It opens when rendered; the browser traps focus and handles Escape. */
export function Dialog(props: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={props.title}
      onCancel={(event) => {
        event.preventDefault();
        props.onClose();
      }}
    >
      <header>
        <h2>{props.title}</h2>
        <button type="button" className="icon-button" aria-label="Close" onClick={props.onClose}>
          <X aria-hidden="true" />
        </button>
      </header>
      {props.children}
    </dialog>
  );
}
