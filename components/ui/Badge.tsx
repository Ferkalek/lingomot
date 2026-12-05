import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

type Tone = "neutral" | "primary" | "warn";

const tones: Record<Tone, string> = {
  neutral: "bg-mint text-text-muted",
  primary: "bg-primary-tint text-primary",
  warn: "bg-warn-surface text-warn",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: Tone;
  /** Готовий елемент іконки, напр. <WifiOffIcon className="size-4" /> */
  icon?: ReactNode;
};

export function Badge({ tone = "neutral", icon, className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cx("inline-flex items-center gap-1 rounded-pill px-2 py-1 text-caption", tones[tone], className)}
      {...rest}
    >
      {icon}
      {children}
    </span>
  );
}