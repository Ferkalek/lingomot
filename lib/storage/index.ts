import { DexieRepository } from "./dexie-repository";
import type { Repository } from "./repository";

let instance: Repository | undefined;

/** Єдиний екземпляр сховища; створюється ліниво — лише в браузері, де є IndexedDB. */
export function getRepository(): Repository {
  instance ??= new DexieRepository();
  return instance;
}

export type { Repository, NewDeck, NewCard, ParsedRow, RepositoryErrorCode } from "./repository";
export { RepositoryError } from "./repository";
export type { BackupV1, BackupErrorCode } from "./backup";
export { BackupError, parseBackup } from "./backup";
export { ensurePersistentStorage, requestPersistentStorage, type PersistOutcome } from "./persist";
export { describeError } from "./error-message";
