"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { useT } from "@/lib/i18n/react";
import { describeError, getRepository, RepositoryError } from "@/lib/storage";

const MAX_LANGUAGE_LENGTH = 40;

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
      setTitleError(t.importPage.titleRequired);
      return;
    }
    setPending(true);
    setFormError(undefined);
    try {
      await getRepository().createDeck({ title, language });
      router.push("/"); // сторінка колоди з'явиться в кроці 4 — тоді тут буде `/deck?id=…`
    } catch (error) {
      if (error instanceof RepositoryError && error.code === "duplicate_title") setTitleError(describeError(error, t));
      else setFormError(error);
      setPending(false);
    }
  }

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label={t.importPage.titleLabel}
            value={title}
            error={titleError}
            onChange={(event) => {
              setTitle(event.target.value);
              setTitleError(undefined);
            }}
            autoComplete="off"
          />
          <Input
            label={t.importPage.languageLabel}
            hint={t.importPage.languageHint}
            value={language}
            maxLength={MAX_LANGUAGE_LENGTH}
            onChange={(event) => setLanguage(event.target.value)}
            autoComplete="off"
          />
        </div>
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