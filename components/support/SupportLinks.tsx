"use client";

import { Button } from "@/components/ui/Button";
import { useLocale, useT } from "@/lib/i18n/react";
import { SUPPORT_URLS, supportMethods, type SupportMethod } from "@/lib/support/config";

export function SupportLinks({ onSupport, className = "" }: { onSupport: (method: SupportMethod) => void; className?: string }) {
  const locale = useLocale();
  const t = useT();
  const labels: Record<SupportMethod, string> = { koFi: t.support.koFi, monobank: t.support.monobank };

  return (
    <div className={`flex flex-col gap-2 sm:flex-row sm:flex-wrap ${className}`}>
      {supportMethods(locale).map((method) => (
        <Button
          key={method}
          href={SUPPORT_URLS[method]}
          target="_blank"
          rel="noopener noreferrer"
          variant="secondary"
          fullWidth
          className="whitespace-nowrap sm:w-auto"
          onClick={() => onSupport(method)}
        >
          {labels[method]}
        </Button>
      ))}
    </div>
  );
}
