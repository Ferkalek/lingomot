import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "@/lib/cx";
import { controlClass, Field } from "./Field";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label: string;
  hint?: string;
  error?: string;
  /** Готовий елемент іконки ліворуч у полі, напр. <LinkIcon /> */
  icon?: ReactNode;
  className?: string;
  /** Додаткові класи підпису */
  labelClassName?: string;
  /** Ref на <input> (напр. для керування фокусом) */
  ref?: Ref<HTMLInputElement>;
};

export function Input({ label, hint, error, icon, className, labelClassName, id, ...rest }: InputProps) {
  return (
    <Field label={label} hint={hint} error={error} id={id} className={className} labelClassName={labelClassName}>
      {(control) => (
        <div className="relative">
          {icon ? (
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-quiet">{icon}</span>
          ) : null}
          <input {...rest} {...control} className={cx(controlClass, "h-control", icon ? "pl-12" : false)} />
        </div>
      )}
    </Field>
  );
}