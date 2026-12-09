import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import { SkipLink } from "./SkipLink";

describe("SkipLink", () => {
  it("посилання на #main, видиме лише у фокусі", () => {
    render(<SkipLink />);
    const link = screen.getByRole("link", { name: t.common.skipToContent });
    expect(link.getAttribute("href")).toBe("#main");
    expect(link.className).toContain("sr-only");
    expect(link.className).toContain("focus:not-sr-only");
  });
});