"use client";

import { Button } from "@/components/button/button";
import { Icon } from "@/components/icon/icon";
import { useEffect, useId, useRef } from "react";
import styles from "./confirm-dialog.module.css";

type ConfirmDialogProps = {
  title: string;
  text: string;
  confirm: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children?: React.ReactNode;
};

export function ConfirmDialog({
  title,
  text,
  confirm,
  danger,
  busy,
  onConfirm,
  onClose,
  children,
}: Readonly<ConfirmDialogProps>) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      role={danger ? "alertdialog" : undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onClose={onClose}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      <p id={`${id}-text`}>{text}</p>
      {children}
      <footer>
        <Button onClick={() => ref.current?.close()}>Cancelar</Button>
        <Button
          variant={danger ? "danger" : "primary"}
          busy={busy}
          onClick={onConfirm}
        >
          {danger && !busy && <Icon name="trash" />}
          {confirm}
        </Button>
      </footer>
    </dialog>
  );
}
