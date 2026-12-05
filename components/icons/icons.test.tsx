import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import * as icons from "./index";

const entries = Object.entries(icons);

describe("icons", () => {
  it("експортує 27 іконок", () => {
    expect(entries).toHaveLength(27);
  });

  it.each(entries)("%s: декоративний svg на сітці 24", (_name, Cmp) => {
    const { container } = render(<Cmp />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("viewBox")).toBe("0 0 24 24");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
  });
});
