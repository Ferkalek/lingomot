import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { NavTabs } from "./NavTabs";

const route = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

const labels = [t.nav.decks, t.nav.study, t.nav.add, t.nav.import];

describe("NavTabs", () => {
  it("показує чотири вкладки у фіксованому порядку", () => {
    route.pathname = "/";
    render(<NavTabs />);
    expect(screen.getAllByRole("link").map((a) => a.textContent)).toEqual(labels);
  });

  it.each([
    ["/", t.nav.decks],
    ["/deck", t.nav.decks],
    ["/study", t.nav.study],
    ["/add", t.nav.add],
    ["/import", t.nav.import],
  ])("%s → активна вкладка «%s»", (pathname, active) => {
    route.pathname = pathname;
    render(<NavTabs />);
    const current = screen.getAllByRole("link").filter((a) => a.getAttribute("aria-current") === "page");
    expect(current.map((a) => a.textContent)).toEqual([active]);
  });

  it.each(["/settings", "/design"])("%s → жодна вкладка не активна", (pathname) => {
    route.pathname = pathname;
    render(<NavTabs />);
    expect(screen.getAllByRole("link").some((a) => a.hasAttribute("aria-current"))).toBe(false);
  });
});
