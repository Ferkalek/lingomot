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

const smallIcons: Record<Level, ReactNode> = {
  1: <Level1Icon className="size-3" />,
  2: <Level2Icon className="size-3" />,
  3: <Level3Icon className="size-3" />,
};

/** Рівень знання: іконка-форма + підпис + колір (стан не лише кольором). `count` — кількість слів рівня (розподіл на картці колоди). */
export function LevelChip({ level, count, size = "md" }: { level: Level; count?: number; size?: "md" | "sm" }) {
  const t = useT();
  return (
    <Badge tone={tones[level]} size={size} icon={size === "sm" ? smallIcons[level] : icons[level]}>
      {t.levels[level]}
      {count === undefined ? null : ` ${count}`}
    </Badge>
  );
}