import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

type Tone = "neutral" | "primary" | "warn";
type Size = "md" | "sm";

const tones: Record<Tone, string> = {
  neutral: "bg-mint text-text-muted",
  primary: "bg-primary-tint text-primary",
  warn: "bg-warn-surface text-warn",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: Tone;
  /** `sm` — compact: розподіл за рівнями на картці колоди (висота 16 px) */
  size?: Size;
  /** Готовий елемент іконки, напр. <WifiOffIcon className="size-4" /> */
  icon?: ReactNode;
};

export function Badge({ tone = "neutral", size = "md", icon, className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cx("inline-flex items-center gap-1 rounded-pill px-2 text-caption", size === "sm" ? "py-0" : "py-1", tones[tone], className)}
      {...rest}
    >
      {icon}
      {children}
    </span>
  );
}