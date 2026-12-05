import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GroupHeading } from "./GroupHeading";

describe("GroupHeading", () => {
  it("рендерить заголовок другого рівня", () => {
    render(<GroupHeading>Англійська</GroupHeading>);
    expect(screen.getByRole("heading", { level: 2, name: "Англійська" })).toBeTruthy();
  });
});
