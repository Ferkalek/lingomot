"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DeckFields } from "@/components/deck/DeckFields";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { useT } from "@/lib/i18n/react";
import { describeError, getRepository, RepositoryError } from "@/lib/storage";

/**
 * Мінімальна форма створення колоди (M2, ADR-030): назва + необов'язкова мова → «Створити колоду».
 * У M4 сторінку розширять SegmentedControl-ом джерел.
 */
export function NewDeckForm() {
  const t = useT();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState("");
  const [titleError, setTitleError] = useState<string | undefined>();
  const [formError, setFormError] = useState<unknown>(undefined);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (title.trim() === "") {
      setTitleError(t.deckForm.titleRequired);
      return;
    }
    setPending(true);
    setFormError(undefined);
    try {
      const deck = await getRepository().createDeck({ title, language });
      router.push(`/deck?id=${encodeURIComponent(deck.id)}`);
    } catch (error) {
      if (error instanceof RepositoryError && error.code === "duplicate_title") setTitleError(describeError(error, t));
      else setFormError(error);
      setPending(false);
    }
  }

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <DeckFields
          title={title}
          language={language}
          titleError={titleError}
          onTitleChange={(value) => {
            setTitle(value);
            setTitleError(undefined);
          }}
          onLanguageChange={setLanguage}
        />
        {formError !== undefined ? <Notice variant="error" title={describeError(formError, t)} /> : null}
        <div>
          <Button type="submit" disabled={pending} fullWidth className="md:w-auto">
            {t.importPage.submit}
          </Button>
        </div>
      </form>
    </Card>
  );
}