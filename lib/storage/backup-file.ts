import type { BackupV1 } from "./backup";

/** Ім'я файлу копії за локальною датою: `lingomot-backup-2026-12-04.json`. */
export function backupFileName(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `lingomot-backup-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

/** Зручний для читання JSON (відступ 2) — копію можна відкрити й переглянути. */
export function serializeBackup(backup: BackupV1): string {
  return JSON.stringify(backup, null, 2);
}