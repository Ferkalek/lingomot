"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "./Button";

type ToastProps = {
  message: string;
  /** Одна дія (напр. «Оновити») */
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  /** Через скільки мс зникає; за замовчуванням 4 с */
  duration?: number;
};

/** Короткочасне повідомлення над нижньою навігацією. Таймер стоїть на паузі, поки на ньому курсор або фокус. */
export function Toast({ message, actionLabel, onAction, onDismiss, duration = 4000 }: ToastProps) {
  const [paused, setPaused] = useState(false);
  const dismiss = useRef(onDismiss);

  useEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => dismiss.current(), duration);
    return () => clearTimeout(timer);
  }, [paused, duration]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-nav-clear md:pb-6">
      <div
        role="status"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className="pointer-events-auto flex w-full max-w-dialog items-center gap-3 rounded-base border border-line bg-surface p-4 shadow-pop"
      >
        <p className="min-w-0 flex-1 text-sm">{message}</p>
        {actionLabel && onAction ? (
          <Button variant="quiet" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
