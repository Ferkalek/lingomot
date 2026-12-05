import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { uk } from "@/lib/i18n/uk";
import { RepositoryError } from "@/lib/storage/repository";
import RouteError from "./error";

afterEach(() => vi.restoreAllMocks());

describe("app/error.tsx", () => {
  it("заголовок, текст помилки, логування й повтор", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const reset = vi.fn();
    const error = new RepositoryError("not_found");
    render(<RouteError error={error} reset={reset} />);
    expect(screen.getByRole("heading", { level: 1, name: uk.errors.title })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain(uk.errors.repository.not_found);
    expect(log).toHaveBeenCalledWith(error);
    fireEvent.click(screen.getByRole("button", { name: uk.errors.retry }));
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
