"use client";

import type { ReactNode } from "react";
import { Level1Icon, Level2Icon, Level3Icon } from "@/components/icons";
import type { Level } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/react";
import { Badge } from "./Badge";

const tones = { 1: "neutral", 2: "warn", 3: "primary" } as const;

const icons: Record<Level, ReactNode> = {
  1: <Level1Icon className="size-4" />,
  2: <Level2Icon className="size-4" />,
  3: <Level3Icon className="size-4" />,
};

/** Рівень знання: іконка-форма + підпис + колір (стан не лише кольором). `count` — кількість слів рівня (розподіл на картці колоди). */
export function LevelChip({ level, count }: { level: Level; count?: number }) {
  const t = useT();
  return (
    <Badge tone={tones[level]} icon={icons[level]}>
      {t.levels[level]}
      {count === undefined ? null : ` ${count}`}
    </Badge>
  );
}