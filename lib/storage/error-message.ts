import type { Dictionary } from "../i18n";
import { ImportError } from "../import/errors";
import { BackupError } from "./backup";
import { RepositoryError } from "./repository";

/** Текст помилки для користувача: відомі коди — з i18n, решта — загальне повідомлення. */
export function describeError(error: unknown, dict: Dictionary): string {
  if (error instanceof RepositoryError) return dict.errors.repository[error.code];
  if (error instanceof ImportError) return dict.errors.import[error.code];
  if (error instanceof BackupError) return dict.errors.backup[error.code];
  return dict.errors.generic;
}