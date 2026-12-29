import { useEffect, useId, useRef, type ReactNode } from 'react';
import styles from './Modal.module.css';

type ModalProps = {
  title: string;
  onClose: () => void;
  'data-testid'?: string;
  children: ReactNode;
};

export function Modal({ title, onClose, 'data-testid': dataTestId, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    // Strict Mode の再マウントやアンマウント時にブラウザ側の開閉状態を確実に同期
    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      aria-labelledby={titleId}
      data-testid={dataTestId}
      onCancel={(e) => {
        // Escキー押下時はブラウザ標準で閉じず、親の state 更新に任せる
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // 背景（backdrop）クリック時も親の state 更新に任せる
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className={styles.content}>
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
        </header>
        <div>{children}</div>
      </div>
    </dialog>
  );
}