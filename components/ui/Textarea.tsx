import type { TextareaHTMLAttributes } from "react";
import { controlClass, Field } from "./Field";

type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> & {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
};

/** Те саме поле, висота від 8 рядків (rows), розтягується по вертикалі. */
export function Textarea({ label, hint, error, className, id, rows = 8, ...rest }: TextareaProps) {
  return (
    <Field label={label} hint={hint} error={error} id={id} className={className}>
      {(control) => <textarea {...rest} {...control} rows={rows} className={`${controlClass} resize-y py-3`} />}
    </Field>
  );
}
