import type { SelectHTMLAttributes } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { controlClass, Field } from "./Field";

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "className"> & {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
};

/** Нативний <select> у загальному вигляді поля + шеврон. Варіанти — як <option> у children. */
export function Select({ label, hint, error, className, id, children, ...rest }: SelectProps) {
  return (
    <Field label={label} hint={hint} error={error} id={id} className={className}>
      {(control) => (
        <div className="relative">
          <select {...rest} {...control} className={`${controlClass} h-control appearance-none pr-8`}>
            {children}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-icon -translate-y-1/2 text-text-quiet" />
        </div>
      )}
    </Field>
  );
}
