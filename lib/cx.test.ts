import { describe, expect, it } from "vitest";
import { cx } from "./cx";

describe("cx", () => {
  it("склеює рядки й відкидає хибні значення", () => {
    expect(cx("a", false, null, undefined, "", "b")).toBe("a b");
  });
});
