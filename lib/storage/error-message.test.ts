import { describe, expect, it } from "vitest";
import { uk } from "../i18n/uk";
import { BackupError, type BackupErrorCode } from "./backup";
import { IMPORT_ERROR_CODES, ImportError } from "../import/errors";
import { describeError } from "./error-message";
import { RepositoryError, type RepositoryErrorCode } from "./repository";

describe("describeError", () => {
  it("кожен код RepositoryError має свій текст", () => {
    const codes: RepositoryErrorCode[] = ["duplicate_title", "not_found"];
    for (const code of codes) {
      expect(describeError(new RepositoryError(code), uk)).toBe(uk.errors.repository[code]);
    }
    expect(describeError(new RepositoryError("duplicate_title"), uk)).not.toBe(describeError(new RepositoryError("not_found"), uk));
  });

  it("кожен код BackupError має свій текст", () => {
    const codes: BackupErrorCode[] = ["invalid_json", "unsupported_version", "invalid_data"];
    for (const code of codes) {
      const text = describeError(new BackupError(code, "dev message"), uk);
      expect(text).toBe(uk.errors.backup[code]);
      expect(text).not.toContain("dev message"); // технічний message не показуємо
    }
  });

  it("кожен код ImportError має свій текст", () => {
    for (const code of IMPORT_ERROR_CODES) {
      expect(describeError(new ImportError(code, "dev message"), uk)).toBe(uk.errors.import[code]);
    }
  });

  it("невідома помилка й не-Error → загальний текст", () => {
    expect(describeError(new Error("boom"), uk)).toBe(uk.errors.generic);
    expect(describeError("boom", uk)).toBe(uk.errors.generic);
    expect(describeError(undefined, uk)).toBe(uk.errors.generic);
  });
});