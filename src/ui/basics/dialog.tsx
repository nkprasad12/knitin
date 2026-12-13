import { JSX } from '@solidjs/web/jsx-runtime';
import styles from './dialog.module.css';
import { createEffect } from 'solid-js';

export interface DialogProps {
  id?: string;
  open: boolean;
  onClose: () => void;
  children: JSX.Element;
}

export function Dialog(props: DialogProps) {
  let ref!: HTMLDialogElement;
  let pointerDownOnBackdrop = false;

  createEffect(
    () => props.open,
    (isOpen) => {
      if (isOpen === ref.open) return;
      if (isOpen) {
        ref.showModal();
      } else {
        ref.close();
      }
    },
  );

  return (
    <dialog
      id={props.id}
      ref={ref}
      class={styles.dialog}
      onClose={() => props.onClose()}
      onPointerDown={(e) => {
        pointerDownOnBackdrop = e.target === ref;
      }}
      onClick={(e) => {
        if (pointerDownOnBackdrop && e.target === ref) {
          ref.close();
        }
        pointerDownOnBackdrop = false;
      }}
    >
      <div style={{ padding: '1em' }}>{props.children}</div>
    </dialog>
  );
}
