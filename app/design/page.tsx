import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import * as icons from "@/components/icons";
import { AddIcon, ArrowRightIcon, FolderOffIcon, LinkIcon, TrashIcon, WifiOffIcon } from "@/components/icons";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { DeckCard } from "@/components/deck/DeckCard";
import { GroupHeading } from "@/components/ui/GroupHeading";
import { Input } from "@/components/ui/Input";
import { GradeChip } from "@/components/ui/GradeChip";
import { LevelChip } from "@/components/ui/LevelChip";
import { LoadingState } from "@/components/ui/LoadingState";
import { Notice } from "@/components/ui/Notice";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { AnswerCheckDemo, FlashCardDemo, RatingButtonsDisabledDemo, SessionSummaryDemo, StudySessionDemo, StudySetupDemo } from "./study-demos";
import { ClosableNoticeDemo, DeckEditorDemo, DeckListDemo, DialogDemo, EditableRowsDemo, PwaDemo, ErrorFallbackDemo, SegmentedDemo, ToastDemo, WordListDemo } from "./demos";
import { emptyFsrsProgress, fromLegacyLevel } from "@/lib/domain/fsrs";
import type { Card as WordCard, Deck, Level } from "@/lib/domain/types";
import { t } from "@/lib/i18n";

const now = "2026-01-01T00:00:00.000Z";
const demoDeck: Deck = { id: "demo", title: "IT & Tech", createdAt: now, updatedAt: now };
const demoCards: WordCard[] = [1, 1, 2, 3, 3, 3].map((level, i) => ({
  id: `demo-${i}`,
  deckId: "demo",
  term: "term",
  translation: "translation",
  progress: { forward: fromLegacyLevel(level as Level, now, new Date(now)), reverse: emptyFsrsProgress() },
  createdAt: now,
  updatedAt: now,
}));

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="mb-4">
      <h2 className="mb-4 text-h2">{title}</h2>
      {children}
    </Card>
  );
}

/** Жива вітрина станів (лише dev; AGENTS правило 8). */
export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <Container>
      <PageHeader title="Design" />

      <Section title="Button">
        <div className="flex flex-wrap items-center gap-3">
          <Button>{t.nav.add}</Button>
          <Button variant="secondary">{t.nav.add}</Button>
          <Button variant="quiet">{t.nav.add}</Button>
          <Button variant="danger" icon={<TrashIcon />}>{t.nav.add}</Button>
          <Button icon={<AddIcon />}>{t.nav.add}</Button>
          <Button disabled>{t.nav.add}</Button>
          <Button variant="secondary" disabled>{t.nav.add}</Button>
          <Button href="/" variant="secondary" icon={<ArrowRightIcon />}>{t.nav.decks}</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button iconOnly variant="quiet" icon={<TrashIcon />} aria-label="trash" />
          <Button iconOnly variant="secondary" icon={<AddIcon />} aria-label={t.nav.add} />
          <Button iconOnly icon={<AddIcon />} aria-label={t.nav.add} />
        </div>
        <div className="mt-4">
          <Button fullWidth>{t.nav.add}</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm" variant="secondary" icon={<AddIcon className="size-4" />}>{t.nav.add}</Button>
          <Button size="sm" iconOnly variant="quiet" icon={<TrashIcon />} aria-label="trash" />
        </div>
      </Section>

      <Section title="Badge">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>{t.levels[1]}</Badge>
          <Badge tone="primary">7 / 12</Badge>
          <Badge tone="warn">warn</Badge>
          <Badge icon={<WifiOffIcon className="size-4" />}>{t.header.offline}</Badge>
        </div>
      </Section>

      <Section title="LevelChip">
        <div className="flex flex-wrap items-center gap-3">
          <LevelChip level={1} />
          <LevelChip level={2} />
          <LevelChip level={3} />
          <LevelChip level={1} count={5} />
          <LevelChip size="sm" level={1} count={5} />
          <LevelChip size="sm" level={2} count={3} />
          <LevelChip size="sm" level={3} count={2} />
          <LevelChip level={2} count={2} />
          <LevelChip level={3} count={0} />
        </div>
      </Section>
      <Section title="GradeChip">
        <div className="flex flex-wrap items-center gap-2">
          <GradeChip grade={1} />
          <GradeChip grade={2} count={2} />
          <GradeChip grade={3} count={5} />
          <GradeChip grade={4} count={1} />
        </div>
      </Section>

      <Section title="Field">
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Input" placeholder="placeholder" />
          <Input label="Input + hint" hint="hint" />
          <Input label="Input + error" error="error" defaultValue="value" />
          <Input label="Input + icon" icon={<LinkIcon />} placeholder="https://" />
          <Input label="Input disabled" disabled defaultValue="disabled" />
          <Select label="Select" defaultValue="b">
            <option value="a">A</option>
            <option value="b">B</option>
          </Select>
          <Select label="Select + error" error="error">
            <option value="a">A</option>
          </Select>
          <Textarea label="Textarea" hint="rows = 8" />
        </div>
      </Section>

      <Section title="SegmentedControl">
        <SegmentedDemo />
      </Section>

      <Section title="Notice">
        <div className="flex flex-col gap-3">
          <Notice title="info">text</Notice>
          <Notice variant="success" title="success" />
          <Notice variant="error" title="error">
            text
          </Notice>
          <ClosableNoticeDemo />
        </div>
      </Section>

      <Section title="LoadingState">
        <LoadingState />
      </Section>

      <Section title="DeckCard">
        <div className="flex flex-col gap-3">
          <DeckCard deck={demoDeck} cards={demoCards} />
          <DeckCard deck={{ ...demoDeck, id: "empty", title: "Empty deck" }} cards={[]} />
          <DeckCard deck={{ ...demoDeck, id: "loading", title: "Loading (cards undefined)" }} cards={undefined} />
        </div>
      </Section>

      <Section title="DeckList">
        <DeckListDemo />
      </Section>

      <Section title="DeckEditor (DeckFields)">
        <DeckEditorDemo />
      </Section>

      <Section title="WordList (WordItem, WordEditor)">
        <WordListDemo />
      </Section>

      <Section title="EditableRows (перегляд імпорту)">
        <EditableRowsDemo />
      </Section>

      <Section title="PWA: оновлення й встановлення">
        <PwaDemo />
      </Section>

      <Section title="ErrorFallback">
        <ErrorFallbackDemo />
      </Section>

      <Section title="ProgressBar">
        <div className="flex flex-col gap-3">
          <ProgressBar value={0} max={12} label="0 / 12" />
          <ProgressBar value={7} max={12} label="7 / 12" />
          <ProgressBar value={12} max={12} label="12 / 12" />
        </div>
      </Section>

      <Section title="FlashCard + RatingButtons">
        <FlashCardDemo />
      </Section>

      <Section title="RatingButtons (disabled)">
        <RatingButtonsDisabledDemo />
      </Section>

      <Section title="AnswerCheck (match / none / empty)">
        <AnswerCheckDemo />
      </Section>

      <Section title="StudySetup (є що повторювати)">
        <StudySetupDemo variant="due" />
      </Section>

      <Section title="StudySetup (на сьогодні все повторено)">
        <StudySetupDemo variant="done" />
      </Section>

      <Section title="StudySetup (колода без слів)">
        <StudySetupDemo variant="empty" />
      </Section>

      <Section title="StudySetup (завантаження)">
        <StudySetupDemo variant="loading" />
      </Section>

      <Section title="StudySession (демо без сховища)">
        <StudySessionDemo />
      </Section>

      <Section title="SessionSummary">
        <SessionSummaryDemo />
      </Section>

      <Section title="GroupHeading">
        <div>
          <GroupHeading>{t.nav.decks}</GroupHeading>
          <p className="text-sm text-text-muted">first heading: no top padding</p>
          <GroupHeading>{t.nav.study}</GroupHeading>
          <p className="text-sm text-text-muted">next heading: pt-6</p>
        </div>
      </Section>

      <Section title="EmptyState">
        <EmptyState
          icon={<FolderOffIcon className="size-8" />}
          title="Title"
          description="One short sentence explaining the empty state."
          action={<Button href="/design">Action</Button>}
        />
      </Section>

      <Section title="Dialog / Toast">
        <div className="flex flex-wrap items-center gap-3">
          <DialogDemo />
          <ToastDemo />
        </div>
      </Section>

      <Section title="Icons">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries(icons).map(([name, Icon]) => (
            <li key={name} className="flex items-center gap-2 text-sm">
              <Icon className="size-6" />
              <span className="min-w-0 truncate">{name}</span>
            </li>
          ))}
        </ul>
      </Section>
    </Container>
  );
}