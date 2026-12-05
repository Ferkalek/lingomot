import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import { LoadingState } from "./LoadingState";

describe("LoadingState", () => {
  it("показує текст із role=status", () => {
    render(<LoadingState />);
    expect(screen.getByRole("status").textContent).toBe(t.common.loading);
  });
});