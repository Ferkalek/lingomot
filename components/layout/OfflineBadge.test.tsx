import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { OfflineBadge } from "./OfflineBadge";

const onLine = vi.spyOn(window.navigator, "onLine", "get");

afterEach(() => onLine.mockReset());

describe("OfflineBadge", () => {
  it("онлайн — нічого не показує", () => {
    onLine.mockReturnValue(true);
    render(<OfflineBadge />);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("реагує на події offline/online", () => {
    onLine.mockReturnValue(true);
    render(<OfflineBadge />);

    act(() => {
      onLine.mockReturnValue(false);
      window.dispatchEvent(new Event("offline"));
    });
    expect(screen.getByRole("status").textContent).toBe(t.header.offline);

    act(() => {
      onLine.mockReturnValue(true);
      window.dispatchEvent(new Event("online"));
    });
    expect(screen.queryByRole("status")).toBeNull();
  });
});
