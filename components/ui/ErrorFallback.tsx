"use client";

import { describeError } from "@/lib/storage/error-message";
import { useT } from "@/lib/i18n/react";
import { Button } from "./Button";
import { Notice } from "./Notice";

type ErrorFallbackProps = {
  error: unknown;
  /** Повторити дію (перерендер сегмента, повторне читання тощо) */
  onRetry: () => void;
};

/** Стан помилки: Notice error з текстом за кодом + одна дія «Спробувати ще раз». Для сторінок і секцій. */
export function ErrorFallback({ error, onRetry }: ErrorFallbackProps) {
  const t = useT();
  return (
    <div className="flex flex-col items-start gap-4">
      <Notice variant="error" title={describeError(error, t)} className="w-full" />
      <Button onClick={onRetry}>{t.errors.retry}</Button>
    </div>
  );
}
