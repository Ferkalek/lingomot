"use client";

import { DownloadIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { useT } from "@/lib/i18n/react";
import { useInstallPrompt } from "@/lib/pwa/install";

type InstallNoticeProps = {
  /** native — кнопка «Встановити» (Chrome/Android); ios — лише підказка */
  mode: "native" | "ios";
  onInstall: () => void;
  onDismiss: () => void;
  className?: string;
};

/** Подання пропозиції встановити застосунок (кероване пропсами, є на `/design`). */
export function InstallNotice({ mode, onInstall, onDismiss, className }: InstallNoticeProps) {
  const t = useT();
  return (
    <Notice variant="info" title={t.pwa.install.title} onClose={onDismiss} className={className}>
      <p>{mode === "ios" ? t.pwa.install.iosText : t.pwa.install.text}</p>
      {mode === "native" ? (
        <Button variant="secondary" icon={<DownloadIcon />} className="mt-3" onClick={onInstall}>
          {t.pwa.install.action}
        </Button>
      ) : null}
    </Notice>
  );
}

/** Ненав'язлива пропозиція встановити застосунок (сторінка колод). Закривається назавжди. */
export function InstallPrompt() {
  const { mode, install, dismiss } = useInstallPrompt();
  if (!mode) return null;
  return <InstallNotice mode={mode} onInstall={() => void install()} onDismiss={dismiss} className="mb-4" />;
}