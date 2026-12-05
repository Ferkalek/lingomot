"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { useT } from "@/lib/i18n/react";
import { Button } from "./Button";

type DialogProps = {
  open: boolean;
  title: string;
  /** 1–2 речення пояснення */
  children: ReactNode;
  /** Підпис дії, напр. «Видалити» */
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Діалог підтвердження незворотної дії на нативному <dialog>: showModal() дає фокус-пастку,
 * інертний фон і Esc. Кнопка «Скасувати» стоїть першою, тож отримує початковий фокус.
 */
export function Dialog({ open, title, children, confirmLabel, onConfirm, onCancel }: DialogProps) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault(); // Esc: рішення за батьківським компонентом
        onCancel();
      }}
      className="m-0 h-full max-h-none w-full max-w-none items-center justify-center bg-transparent p-4 text-text backdrop:bg-text/40 open:flex"
    >
      <div className="w-full max-w-dialog rounded-base border border-line bg-surface p-6 shadow-pop">
        <h2 id={titleId} className="text-h2">
          {title}
        </h2>
        <div id={descriptionId} className="mt-2 text-text-muted">
          {children}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel}>
            {t.common.cancel}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}