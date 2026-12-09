"use client";

import { Fragment } from "react";
import { GroupHeading } from "@/components/ui/GroupHeading";
import { groupDecks } from "@/lib/domain/decks";
import { languageName } from "@/lib/domain/languages";
import type { Deck } from "@/lib/domain/types";
import { useLocale, useT } from "@/lib/i18n/react";
import { useCards } from "@/lib/storage/hooks";
import { DeckCard } from "./DeckCard";

function DeckListItem({ deck, headingLevel }: { deck: Deck; headingLevel: 2 | 3 }) {
  const cards = useCards(deck.id);
  return <DeckCard deck={deck} cards={cards} headingLevel={headingLevel} />;
}

/** Список колод; якщо мов ≥ 2 — групи із заголовками (ADR-020), «Без мови» останньою. */
export function DeckList({ decks }: { decks: readonly Deck[] }) {
  const t = useT();
  const locale = useLocale();
  const groups = groupDecks(decks, locale);
  const labeled = groups.length > 1;

  return (
    <div>
      {groups.map((group) => (
        <Fragment key={group.language ?? "no-language"}>
          {labeled ? <GroupHeading>{group.language ? languageName(group.language, locale) : t.decks.noLanguage}</GroupHeading> : null}
          <ul className="flex flex-col gap-3">
            {group.decks.map((deck) => (
              <li key={deck.id}>
                <DeckListItem deck={deck} headingLevel={labeled ? 3 : 2} />
              </li>
            ))}
          </ul>
        </Fragment>
      ))}
    </div>
  );
}