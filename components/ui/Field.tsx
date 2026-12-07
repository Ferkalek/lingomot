import { useId, type ReactNode } from "react";
import { AlertIcon } from "@/components/icons";
import { cx } from "@/lib/cx";

/** Атрибути, які Field передає елементу керування (Input, Textarea, Select). */
export type FieldControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

type FieldProps = {
  label: string;
  /** Підказка під полем */
  hint?: string;
  /** Текст помилки під полем; задає aria-invalid */
  error?: string;
  id?: string;
  className?: string;
  /** Додаткові класи підпису (напр. `sm:sr-only`, коли підпис дублює шапку таблиці) */
  labelClassName?: string;
  children: (control: FieldControlProps) => ReactNode;
};

/** Спільна оболонка поля: підпис над полем, помилка й підказка під ним, зв'язок через id/aria. */
export function Field({ label, hint, error, id, className, labelClassName, children }: FieldProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cx("flex flex-col gap-1", className)}>
      <label htmlFor={controlId} className={cx("text-sm font-semibold text-text", labelClassName)}>
        {label}
      </label>
      {children({ id: controlId, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {error ? (
        <p id={errorId} className="flex items-center gap-1 text-sm text-error">
          <AlertIcon className="size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-sm text-text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Спільний вигляд елемента керування: білий фон, рамка line-strong, радіус 12; помилка й фокус змінюють рамку. */
export const controlClass =
  "w-full rounded-base border border-line-strong bg-surface px-3 text-body text-text placeholder:text-text-quiet focus:border-primary aria-invalid:border-error disabled:bg-mint";