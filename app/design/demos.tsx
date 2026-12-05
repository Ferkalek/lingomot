"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DeckList } from "../../components/deck/DeckList";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorFallback } from "@/components/ui/ErrorFallback";
import { Notice } from "@/components/ui/Notice";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Toast } from "@/components/ui/Toast";
import { t } from "@/lib/i18n";
import { BackupError } from "@/lib/storage/backup";
import { RepositoryError } from "@/lib/storage/repository";

/** Інтерактивні приклади для /design (потрібен стан, тож клієнтський файл). */

export function SegmentedDemo() {
  const [value, setValue] = useState<"forward" | "reverse">("forward");
  return (
    <SegmentedControl
      label="SegmentedControl"
      value={value}
      onChange={setValue}
      options={[
        { value: "forward", label: "Forward" },
        { value: "reverse", label: "Reverse" },
      ]}
    />
  );
}

export function ClosableNoticeDemo() {
  const [open, setOpen] = useState(true);
  if (!open) return <p className="text-sm text-text-muted">{t.common.close}</p>;
  return (
    <Notice variant="success" title="Closable" onClose={() => setOpen(false)}>
      onClose
    </Notice>
  );
}

export function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open Dialog
      </Button>
      <Dialog
        open={open}
        title="Dialog title"
        confirmLabel="Confirm"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        One or two sentences explaining what will happen.
      </Dialog>
    </>
  );
}

export function ToastDemo() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setVisible(true)}>
        Show Toast
      </Button>
      {visible ? (
        <Toast
          key="toast"
          message="Toast message"
          actionLabel="Action"
          onAction={() => setVisible(false)}
          onDismiss={() => setVisible(false)}
        />
      ) : null}
    </>
  );
}

export function ErrorFallbackDemo() {
  const [retries, setRetries] = useState(0);
  return (
    <div className="flex flex-col gap-6">
      <ErrorFallback error={new RepositoryError("duplicate_title")} onRetry={() => setRetries((n) => n + 1)} />
      <ErrorFallback error={new BackupError("invalid_json", "demo")} onRetry={() => setRetries((n) => n + 1)} />
      <ErrorFallback error={new Error("demo")} onRetry={() => setRetries((n) => n + 1)} />
      <p className="text-sm text-text-muted">onRetry: {retries}</p>
    </div>
  );
}

const demoNow = "2026-01-01T00:00:00.000Z";
const demoDecks = [
  { id: "d1", title: "IT & Tech", language: "англійська", createdAt: demoNow, updatedAt: demoNow },
  { id: "d2", title: "Podróże", language: "польська", createdAt: demoNow, updatedAt: demoNow },
  { id: "d3", title: "Різне", createdAt: demoNow, updatedAt: demoNow },
];

/** Групи за мовою (≥ 2 мов): заголовки груп, «Без мови» останньою. Слова колод порожні (немає в сховищі). */
export function DeckListDemo() {
  return <DeckList decks={demoDecks} />;
}