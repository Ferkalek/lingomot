"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DeckEditor } from "@/components/deck/DeckEditor";
import { DeckList } from "@/components/deck/DeckList";
import { EditableRows } from "@/components/import/EditableRows";
import { InstallNotice } from "@/components/pwa/InstallPrompt";
import { SupportNotice } from "@/components/support/SupportPrompt";
import { UpdateNotice } from "@/components/pwa/UpdatePrompt";
import { WordList } from "@/components/deck/WordList";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorFallback } from "@/components/ui/ErrorFallback";
import { Notice } from "@/components/ui/Notice";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Toast } from "@/components/ui/Toast";
import { t } from "@/lib/i18n";
import { parseText } from "@/lib/import/parse-text";
import { toEditableRows } from "@/lib/import/rows";
import { fromLegacyLevel } from "@/lib/domain/fsrs";
import type { Card, Deck, Level } from "@/lib/domain/types";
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
  { id: "d1", title: "IT & Tech", language: "en", createdAt: demoNow, updatedAt: demoNow },
  { id: "d2", title: "Podróże", language: "pl", createdAt: demoNow, updatedAt: demoNow },
  { id: "d3", title: "Різне", createdAt: demoNow, updatedAt: demoNow },
];

/** Групи за мовою (≥ 2 мов): заголовки груп, «Без мови» останньою. Слова колод порожні (немає в сховищі). */
export function DeckListDemo() {
  return <DeckList decks={demoDecks} />;
}

const wordsNow = new Date(2026, 11, 4, 12);
const wordProgress = (level: Level, shown: Date | null) => fromLegacyLevel(level, shown ? shown.toISOString() : null, wordsNow);
const initialWords: Card[] = [
  { id: "w1", deckId: "demo", term: "run", translation: "бігти", progress: { forward: wordProgress(3, new Date(2026, 11, 1)), reverse: wordProgress(1, null) }, createdAt: demoNow, updatedAt: demoNow },
  { id: "w2", deckId: "demo", term: "apple", translation: "яблуко", progress: { forward: wordProgress(2, new Date(2026, 11, 3)), reverse: wordProgress(1, null) }, createdAt: demoNow, updatedAt: demoNow },
  { id: "w3", deckId: "demo", term: "a very long phrase to check how wrapping works", translation: "дуже довга фраза для перевірки переносу тексту в картці", progress: { forward: wordProgress(1, null), reverse: wordProgress(3, new Date(2026, 10, 14)) }, createdAt: demoNow, updatedAt: demoNow },
];

/** Редагування й видалення працюють у пам'яті (без сховища); дата «зараз» фіксована — 4 грудня 2026. */
export function WordListDemo() {
  const [cards, setCards] = useState(initialWords);
  return (
    <WordList
      cards={cards}
      now={wordsNow}
      onSave={async (card, term, translation) => setCards((list) => list.map((c) => (c.id === card.id ? { ...c, term, translation } : c)))}
      onDelete={async (card) => setCards((list) => list.filter((c) => c.id !== card.id))}
    />
  );
}

/** Збереження в пам'яті: назва «Words» імітує дублікат (помилка біля поля). */
export function DeckEditorDemo() {
  const [deck, setDeck] = useState<Deck>({ id: "demo", title: "IT & Tech", language: "en", createdAt: demoNow, updatedAt: demoNow });
  return (
    <DeckEditor
      deck={deck}
      onSave={async (title, language) => {
        if (title.trim().toLowerCase() === "words") throw new RepositoryError("duplicate_title");
        setDeck({ ...deck, title: title.trim(), language: language.trim() || undefined });
      }}
      onCancel={() => {}}
    />
  );
}

const sampleText = "to run — бігти\nwell-known - відомий\nпросто слово без роздільника\napple; яблуко";

/** Рядки з `parseText`: третій без роздільника → порожній переклад → помилка й сповіщення. Усе в пам'яті. */
export function EditableRowsDemo() {
  const [rows, setRows] = useState(() => toEditableRows(parseText(sampleText)));
  return <EditableRows rows={rows} onChange={setRows} />;
}


/** Подання без service worker: лише вигляд пропозицій (кнопки нічого не роблять). */
export function PwaDemo() {
  const noop = () => undefined;
  return (
    <div className="flex flex-col gap-4">
      <UpdateNotice onApply={noop} />
      <InstallNotice mode="native" onInstall={noop} onDismiss={noop} />
      <InstallNotice mode="ios" onInstall={noop} onDismiss={noop} />
      <SupportNotice onSupport={noop} onLater={noop} />
    </div>
  );
}
