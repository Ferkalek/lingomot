"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { DeckFields } from "@/components/deck/DeckFields";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { isLanguageCode } from "@/lib/domain/languages";
import { loadSheet } from "@/lib/import/client";
import { ImportError } from "@/lib/import/errors";
import { parseText } from "@/lib/import/parse-text";
import { countInvalidRows, toEditableRows, toParsedRows, type EditableRow } from "@/lib/import/rows";
import { useT } from "@/lib/i18n/react";
import { describeError, getRepository, RepositoryError } from "@/lib/storage";
import { EditableRows } from "./EditableRows";
import { SheetForm } from "./SheetForm";
import { TextForm } from "./TextForm";

type Source = "sheet" | "text" | "empty";

type Fixes = { skipped: number; levelFixes: number; dateFixes: number };

/**
 * Єдина точка входу створення колоди (ADR-030, M4): назва + мова + джерело слів.
 * «Google Таблиця» і «Текст» дають таблицю перегляду (`EditableRows`), яку можна виправити; «Порожня колода» створюється одразу.
 * Після розбору лишається одна кнопка — primary «Зберегти»; кнопка джерела зникає (щоб перезавантажити, змініть посилання/текст — перегляд скидається).
 */
export function NewDeckForm() {
  const t = useT();
  const p = t.importPage;
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState("");
  const [source, setSource] = useState<Source>("sheet");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [rows, setRows] = useState<EditableRow[] | null>(null);
  const [fixes, setFixes] = useState<Fixes | null>(null);
  const [previewVersion, setPreviewVersion] = useState(0);
  const [titleError, setTitleError] = useState<string | undefined>();
  const [languageError, setLanguageError] = useState<string | undefined>();
  const [sourceError, setSourceError] = useState<string | undefined>();
  const [formError, setFormError] = useState<unknown>(undefined);
  const [pending, setPending] = useState(false);
  const [loading, setLoading] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  // Після нового розбору фокус — на заголовок перегляду (екранний читач чує результат, на телефоні екран прокручується)
  useEffect(() => {
    if (previewVersion > 0) previewRef.current?.querySelector<HTMLElement>("h2")?.focus();
  }, [previewVersion]);

  function resetPreview() {
    setRows(null);
    setFixes(null);
    setSourceError(undefined);
    setFormError(undefined);
  }

  function showPreview(next: EditableRow[], nextFixes: Fixes | null) {
    setRows(next);
    setFixes(nextFixes);
    setPreviewVersion((version) => version + 1);
  }

  function changeSource(next: Source) {
    setSource(next);
    resetPreview();
  }

  /** Дія джерела: завантажити / розібрати / створити порожню колоду. */
  async function runSource() {
    if (pending) return;
    setFormError(undefined);
    setSourceError(undefined);

    if (source === "text") {
      const parsed = parseText(text);
      if (parsed.length === 0) {
        setRows(null);
        setFixes(null);
        setSourceError(p.text.empty);
        return;
      }
      showPreview(toEditableRows(parsed), null);
      return;
    }

    if (source === "sheet") {
      setPending(true);
      setLoading(true);
      try {
        const result = await loadSheet(url);
        showPreview(toEditableRows(result.rows), {
          skipped: result.skipped,
          levelFixes: result.levelFixes,
          dateFixes: result.dateFixes,
        });
      } catch (error) {
        setRows(null);
        setFixes(null);
        if (error instanceof ImportError && error.code === "invalid_url") setSourceError(describeError(error, t));
        else setFormError(error);
      } finally {
        setPending(false);
        setLoading(false);
      }
      return;
    }

    if (!validateFields()) return;
    await save(() => getRepository().createDeck({ title, language }));
  }

  /** Назва й мова обов'язкові (мова — код зі списку, ADR-034). Помилки показуються біля полів. */
  function validateFields(): boolean {
    const titleEmpty = title.trim() === "";
    const languageInvalid = !isLanguageCode(language);
    if (titleEmpty) setTitleError(t.deckForm.titleRequired);
    if (languageInvalid) setLanguageError(t.deckForm.languageRequired);
    return !titleEmpty && !languageInvalid;
  }

  async function save(create: () => Promise<{ id: string }>) {
    setPending(true);
    setFormError(undefined);
    try {
      const deck = await create();
      router.push(`/deck?id=${encodeURIComponent(deck.id)}`);
    } catch (error) {
      if (error instanceof RepositoryError && error.code === "duplicate_title") setTitleError(describeError(error, t));
      else setFormError(error);
      setPending(false);
    }
  }

  async function confirm() {
    if (pending || !rows || rows.length === 0 || countInvalidRows(rows) > 0) return;
    if (!validateFields()) return;
    await save(() => getRepository().createDeckWithCards({ title, language }, toParsedRows(rows)));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rows === null || source === "empty") void runSource();
  }

  const hasPreview = rows !== null && source !== "empty";
  const sourceLabel = source === "sheet" ? p.sheet.load : source === "text" ? p.text.parse : p.submit;
  const confirmBlocked = !rows || rows.length === 0 || countInvalidRows(rows) > 0;
  const fixLines = fixes
    ? [
        fixes.skipped > 0 ? p.fixes.skipped.replace("{n}", String(fixes.skipped)) : null,
        fixes.levelFixes > 0 ? p.fixes.levelFixes.replace("{n}", String(fixes.levelFixes)) : null,
        fixes.dateFixes > 0 ? p.fixes.dateFixes.replace("{n}", String(fixes.dateFixes)) : null,
      ].filter((line): line is string => line !== null)
    : [];

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <DeckFields
            title={title}
            language={language}
            titleError={titleError}
            languageError={languageError}
            onTitleChange={(value) => {
              setTitle(value);
              setTitleError(undefined);
            }}
            onLanguageChange={(value) => {
              setLanguage(value);
              setLanguageError(undefined);
            }}
          />
          <SegmentedControl
            label={p.source.label}
            value={source}
            onChange={changeSource}
            options={[
              { value: "sheet", label: p.source.sheet },
              { value: "text", label: p.source.text },
              { value: "empty", label: p.source.empty },
            ]}
          />
          {source === "sheet" ? (
            <SheetForm
              url={url}
              error={sourceError}
              onUrlChange={(value) => {
                setUrl(value);
                resetPreview(); // нове посилання → старий перегляд більше не відповідає джерелу
              }}
            />
          ) : null}
          {source === "text" ? (
            <TextForm
              text={text}
              error={sourceError}
              onTextChange={(value) => {
                setText(value);
                resetPreview();
              }}
            />
          ) : null}
          {formError !== undefined ? <Notice variant="error" title={describeError(formError, t)} /> : null}
          <div className="flex flex-col gap-3 md:flex-row">
            {hasPreview ? (
              <Button type="button" disabled={confirmBlocked || pending} fullWidth className="md:w-auto" onClick={() => void confirm()}>
                {p.confirm}
              </Button>
            ) : null}
            {hasPreview ? null : (
              <Button type="submit" disabled={pending} fullWidth className="md:w-auto">
                {loading ? t.common.loading : sourceLabel}
              </Button>
            )}
          </div>
        </form>
      </Card>

      {hasPreview && rows ? (
        <div ref={previewRef} className="flex flex-col gap-4">
          {fixLines.length > 0 ? (
            <Notice variant="info" title={p.fixes.title}>
              <ul className="list-disc pl-6">
                {fixLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </Notice>
          ) : null}
          <EditableRows rows={rows} onChange={setRows} />
        </div>
      ) : null}
    </div>
  );
}