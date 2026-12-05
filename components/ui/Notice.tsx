"use client";

import type { ReactNode } from "react";
import { AlertIcon, CheckCircleIcon, CloseIcon, InfoIcon } from "@/components/icons";
import { cx } from "@/lib/cx";
import { useT } from "@/lib/i18n/react";
import { Button } from "./Button";

type Variant = "info" | "success" | "error";

const styles: Record<Variant, string> = {
  info: "bg-mint text-text",
  success: "bg-primary-tint text-primary",
  error: "bg-error-surface text-error",
};

const icons: Record<Variant, ReactNode> = {
  info: <InfoIcon />,
  success: <CheckCircleIcon />,
  error: <AlertIcon />,
};

type NoticeProps = {
  variant?: Variant;
  title: string;
  children?: ReactNode;
  /** Якщо задано — показується кнопка закриття */
  onClose?: () => void;
  /** За замовчуванням: alert для error, status для решти */
  role?: "alert" | "status";
  className?: string;
};

export function Notice({ variant = "info", title, children, onClose, role, className }: NoticeProps) {
  const t = useT();
  return (
    <div
      role={role ?? (variant === "error" ? "alert" : "status")}
      className={cx("flex items-start gap-3 rounded-base p-4", styles[variant], className)}
    >
      <span className="flex h-6 shrink-0 items-center">{icons[variant]}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        {children ? <div className="mt-1 text-sm">{children}</div> : null}
      </div>
      {onClose ? (
        <Button
          variant="quiet"
          iconOnly
          icon={<CloseIcon />}
          aria-label={t.common.close}
          onClick={onClose}
          className="-mr-3 -my-3 shrink-0"
        />
      ) : null}
    </div>
  );
}