"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { useLocale, useT } from "@/lib/i18n/react";
import { InstallNotice } from "@/components/pwa/InstallPrompt";
import { useInstallPrompt } from "@/lib/pwa/install";
import { MIN_REVIEW_DAYS, supportMethods } from "@/lib/support/config";
import { deferSupportUntil, getServerNextSupportAt, nextAfterLater, nextAfterSupport, readNextSupportAt, shouldShowSupport, subscribeSupport } from "@/lib/support/schedule";
import { useReviewDays } from "@/lib/storage/hooks";
import { SupportLinks } from "./SupportLinks";

function subscribeOnline(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

const getOnline = () => navigator.onLine;
const getServerOnline = () => true;

type SupportNoticeProps = {
  onSupport: () => void;
  onLater: () => void;
  className?: string;
};

/** Подання пропозиції підтримки; використовується на головній і у вітрині `/design`. */
export function SupportNotice({ onSupport, onLater, className }: SupportNoticeProps) {
  const t = useT();
  const locale = useLocale();
  const hasUrl = supportMethods(locale).length > 0;

  return (
    <Notice variant="info" title={t.support.title} className={className}>
      <p>{t.support.description}</p>
      {hasUrl ? <SupportLinks onSupport={onSupport} className="mt-3" /> : null}
      <Button variant="link" className="mt-2" onClick={onLater}>
        {t.support.later}
      </Button>
    </Notice>
  );
}

/** Обирає один банер для головної: підтримка має пріоритет, а «Не зараз» одразу відкриває інсталяцію. */
export function HomePrompts() {
  const { mode: installMode, install, dismiss } = useInstallPrompt();
  const online = useSyncExternalStore(subscribeOnline, getOnline, getServerOnline);
  const locale = useLocale();
  const nextShowAt = useSyncExternalStore(subscribeSupport, readNextSupportAt, getServerNextSupportAt);
  // Журнал повторень потрібен лише для першого показу (поки розкладу ще немає) і лише до порога
  const reviewDays = useReviewDays(MIN_REVIEW_DAYS, nextShowAt === null);
  const [supportAction, setSupportAction] = useState<"support" | "later" | null>(null);

  if (reviewDays === undefined || nextShowAt === undefined) return null;
  const supportEligible = shouldShowSupport({
    reviewDays,
    nextShowAt,
    now: new Date(),
    online,
    hasUrl: supportMethods(locale).length > 0,
  });

  if (supportEligible && supportAction === null) {
    return (
      <SupportNotice
        className="mb-4"
        onSupport={() => {
          deferSupportUntil(nextAfterSupport(new Date()));
          setSupportAction("support");
        }}
        onLater={() => {
          deferSupportUntil(nextAfterLater(new Date()));
          setSupportAction("later");
        }}
      />
    );
  }

  if (supportAction === "support" || !installMode) return null;
  return <InstallNotice mode={installMode} onInstall={() => void install()} onDismiss={dismiss} className="mb-4" />;
}