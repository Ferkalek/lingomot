"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, MouseEvent, ReactNode } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary" | "quiet" | "link" | "danger";
type Size = "md" | "sm";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-line-strong bg-surface text-text hover:bg-mint",
  quiet: "text-text hover:bg-mint",
  link: "text-text underline decoration-current underline-offset-4 hover:text-primary-hover",
  danger: "border border-error bg-surface text-error hover:bg-error-surface",
};

type BaseProps = {
  variant?: Variant;
  /** `sm` — compact (40 px, `text-sm`) для другорядних дій у шапці сторінки (ADR-032); за замовчуванням `md` (46 px). */
  size?: Size;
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
  const { variant = "primary", size = "md", fullWidth = false, disabled = false, icon, iconOnly = false, className, children, ...rest } = props;
  const ariaLabel = props["aria-label"];

  const classes = cx(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill font-semibold transition-colors duration-150 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    size === "sm" ? "h-control-sm text-sm" : "h-control text-body",
    iconOnly ? (size === "sm" ? "w-control-sm" : "w-control") : variant === "link" ? "px-0" : size === "sm" ? "px-4" : "px-6",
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
