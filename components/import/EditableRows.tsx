"use client";

import { useEffect, useRef } from "react";
import { TrashIcon } from "@/components/icons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { countInvalidRows, isRowInvalid, type EditableRow } from "@/lib/import/rows";
import { useLocale, useT } from "@/lib/i18n/react";
import { plural } from "@/lib/i18n/plural";

type EditableRowsProps = {
  rows: readonly EditableRow[];
  onChange: (rows: EditableRow[]) => void;
};

/**
 * Таблиця попереднього перегляду імпорту (спільна для Google Таблиці й тексту, ADR-025).
 * Керована: рядки й зміни — у батька. Підтвердження блокується через `countInvalidRows(rows) > 0` (кнопка — на сторінці).
 * Одна розмітка: на <640 px рядок — блок із двома полями, від 640 px — рядок таблиці з шапкою стовпців.
 */
export function EditableRows({ rows, onChange }: EditableRowsProps) {
  const t = useT();
  const locale = useLocale();
  const p = t.importPage.preview;
  const containerRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<{ id: string | null } | null>(null);
  const invalid = countInvalidRows(rows);

  // Після видалення рядка фокус не губиться: наступний рядок (або попередній, або заголовок)
  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;
    const target = pending.id ? containerRef.current?.querySelector<HTMLElement>(`[data-row-delete="${pending.id}"]`) : null;
    (target ?? headingRef.current)?.focus();
  }, [rows]);

  function update(id: string, patch: Partial<Pick<EditableRow, "term" | "translation">>) {
    onChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function remove(index: number) {
    const next = rows.filter((_, i) => i !== index);
    pendingFocus.current = { id: next[Math.min(index, next.length - 1)]?.id ?? null };
    onChange(next);
  }

  return (
    <section ref={containerRef} aria-labelledby="preview-title">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="preview-title" ref={headingRef} tabIndex={-1} className="text-h2">
          {p.title}
        </h2>
        <Badge tone="primary">{p.recognized.replace("{n}", String(rows.length))}</Badge>
      </div>

      {invalid > 0 ? <Notice variant="info" title={plural(locale, invalid, p.needFix)} className="mb-4" /> : null}

      {rows.length === 0 ? (
        <p className="text-sm text-text-muted">{p.empty}</p>
      ) : (
        <div className="sm:overflow-hidden sm:rounded-base sm:border sm:border-line sm:bg-surface">
          <div aria-hidden="true" className="hidden grid-cols-12 gap-4 p-4 text-sm font-semibold text-text-muted sm:grid">
            <span className="col-span-5">{p.termLabel}</span>
            <span className="col-span-5">{p.translationLabel}</span>
          </div>
          <ul className="flex flex-col gap-3 sm:gap-0">
            {rows.map((row, index) => {
              const number = index + 1;
              const termEmpty = row.term.trim() === "";
              const translationEmpty = row.translation.trim() === "";
              return (
                <li
                  key={row.id}
                  data-invalid={isRowInvalid(row) || undefined}
                  className="grid gap-3 rounded-base border border-line bg-surface p-3 sm:grid-cols-12 sm:items-start sm:gap-4 sm:rounded-none sm:border-x-0 sm:border-b-0 sm:p-4"
                >
                  <Input
                    className="sm:col-span-5"
                    label={p.termLabel}
                    labelClassName="sm:sr-only"
                    aria-label={`${p.termLabel}, ${number}`}
                    value={row.term}
                    error={termEmpty ? p.required : undefined}
                    onChange={(event) => update(row.id, { term: event.target.value })}
                    autoComplete="off"
                  />
                  <Input
                    className="sm:col-span-5"
                    label={p.translationLabel}
                    labelClassName="sm:sr-only"
                    aria-label={`${p.translationLabel}, ${number}`}
                    value={row.translation}
                    error={translationEmpty ? p.required : undefined}
                    onChange={(event) => update(row.id, { translation: event.target.value })}
                    autoComplete="off"
                  />
                  <div className="flex justify-end sm:col-span-2">
                    <Button
                      variant="quiet"
                      iconOnly
                      icon={<TrashIcon />}
                      aria-label={p.deleteRow.replace("{n}", String(number))}
                      data-row-delete={row.id}
                      onClick={() => remove(index)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}