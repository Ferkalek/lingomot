"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, MouseEvent, ReactNode } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary" | "quiet" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-line-strong bg-surface text-text hover:bg-mint",
  quiet: "text-text hover:bg-mint",
  danger: "border border-error bg-surface text-error hover:bg-error-surface",
};

type BaseProps = {
  variant?: Variant;
  fullWidth?: boolean;
  /** aria-disabled + блокування кліку; елемент лишається фокусованим (01-design-system §4). */
  disabled?: boolean;
  /** Готовий елемент іконки, напр. <AddIcon />; розмір за замовчуванням size-icon. */
  icon?: ReactNode;
  className?: string;
};

type ContentProps =
  | { iconOnly?: false; children: ReactNode; "aria-label"?: string }
  | { iconOnly: true; icon: ReactNode; "aria-label": string; children?: undefined };

type LinkExtras = Omit<ComponentProps<typeof Link>, "href" | "className" | "children" | "aria-label">;
type ButtonExtras = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children" | "disabled" | "aria-label">;

export type ButtonProps = BaseProps & ContentProps & (({ href: string } & LinkExtras) | ({ href?: undefined } & ButtonExtras));

export function Button(props: ButtonProps) {
  const { variant = "primary", fullWidth = false, disabled = false, icon, iconOnly = false, className, children, ...rest } = props;
  const ariaLabel = props["aria-label"];

  const classes = cx(
    "inline-flex h-control items-center justify-center gap-2 rounded-pill text-body font-semibold transition-colors duration-150 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    iconOnly ? "w-control" : "px-6",
    fullWidth && "w-full",
    variants[variant],
    className,
  );
  const content = (
    <>
      {icon}
      {iconOnly ? null : children}
    </>
  );

  if (rest.href !== undefined) {
    const { onClick, ...linkRest } = rest;
    return (
      <Link
        {...linkRest}
        className={classes}
        aria-label={ariaLabel}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : linkRest.tabIndex}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          if (disabled) event.preventDefault();
          else onClick?.(event);
        }}
      >
        {content}
      </Link>
    );
  }

  const { onClick, type, ...buttonRest } = rest;
  return (
    <button
      {...buttonRest}
      type={type ?? "button"}
      className={classes}
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        if (disabled) event.preventDefault();
        else onClick?.(event);
      }}
    >
      {content}
    </button>
  );
}
