"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { DownloadIcon, UploadIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { Notice } from "@/components/ui/Notice";
import { downloadTextFile } from "@/lib/download";
import { plural } from "@/lib/i18n/plural";
import { useLocale, useT } from "@/lib/i18n/react";
import { describeError, getRepository } from "@/lib/storage";
import { parseBackup, type BackupV1 } from "@/lib/storage/backup";
import { backupFileName, serializeBackup } from "@/lib/storage/backup-file";

type Message = { kind: "exported"; name: string } | { kind: "restored" } | { kind: "error"; error: unknown } | null;

/** Резервна копія: експорт у JSON-файл і відновлення з файлу (повна заміна даних після підтвердження; Q20). */
export function BackupSection() {
  const t = useT();
  const locale = useLocale();
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<Message>(null);
  const [pending, setPending] = useState<BackupV1 | null>(null);

  async function onExport() {
    setMessage(null);
    try {
      const backup = await getRepository().exportAll();
      const name = backupFileName(new Date());
      downloadTextFile(name, serializeBackup(backup));
      setMessage({ kind: "exported", name });
    } catch (error) {
      setMessage({ kind: "error", error });
    }
  }

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // щоб повторний вибір того самого файлу теж спрацював
    if (!file) return;
    setMessage(null);
    try {
      setPending(parseBackup(await file.text()));
    } catch (error) {
      setMessage({ kind: "error", error });
    }
  }

  async function onConfirmRestore() {
    const backup = pending;
    setPending(null);
    if (!backup) return;
    try {
      await getRepository().importAll(backup);
      setMessage({ kind: "restored" });
    } catch (error) {
      setMessage({ kind: "error", error });
    }
  }

  return (
    <Card>
      <h2 className="text-h2">{t.settings.backup.title}</h2>
      <p className="mt-2 text-text-muted">{t.settings.backup.description}</p>
      {message ? (
        <div className="mt-4">
          {message.kind === "error" ? (
            <Notice variant="error" title={describeError(message.error, t)} />
          ) : (
            <Notice
              variant="success"
              title={message.kind === "exported" ? t.settings.backup.exported.replace("{name}", message.name) : t.settings.backup.restored}
              onClose={() => setMessage(null)}
            />
          )}
        </div>
      ) : null}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Button icon={<DownloadIcon />} onClick={onExport}>
          {t.settings.backup.export}
        </Button>
        <Button variant="secondary" icon={<UploadIcon />} onClick={() => fileInput.current?.click()}>
          {t.settings.backup.import}
        </Button>
        <input ref={fileInput} type="file" accept="application/json,.json" onChange={onFile} className="hidden" tabIndex={-1} aria-label={t.settings.backup.import} data-testid="backup-file" />
      </div>
      <Dialog
        open={pending !== null}
        title={t.settings.backup.confirmTitle}
        confirmLabel={t.settings.backup.confirmAction}
        onConfirm={onConfirmRestore}
        onCancel={() => setPending(null)}
      >
        {pending
          ? t.settings.backup.confirmText
              .replace("{decks}", plural(locale, pending.decks.length, t.deckCount))
              .replace("{words}", plural(locale, pending.cards.length, t.words))
          : null}
      </Dialog>
    </Card>
  );
}