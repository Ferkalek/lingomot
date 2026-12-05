import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { SegmentedControl } from "./SegmentedControl";

const options = [
  { value: "forward", label: "Вперед" },
  { value: "reverse", label: "Назад" },
] as const;

function Harness({ onChange }: { onChange?: (v: string) => void }) {
  const [value, setValue] = useState<"forward" | "reverse">("forward");
  return (
    <SegmentedControl
      label="Напрямок"
      value={value}
      options={options}
      onChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
    />
  );
}

describe("SegmentedControl", () => {
  it("radiogroup із назвою; вибраний має aria-checked і tabindex=0", () => {
    render(<Harness />);
    expect(screen.getByRole("radiogroup", { name: "Напрямок" })).toBeTruthy();
    const [first, second] = screen.getAllByRole("radio");
    expect(first?.getAttribute("aria-checked")).toBe("true");
    expect(first?.getAttribute("tabindex")).toBe("0");
    expect(second?.getAttribute("aria-checked")).toBe("false");
    expect(second?.getAttribute("tabindex")).toBe("-1");
  });

  it("клік вибирає варіант", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Назад" }));
    expect(onChange).toHaveBeenCalledWith("reverse");
    expect(screen.getByRole("radio", { name: "Назад" }).getAttribute("aria-checked")).toBe("true");
  });

  it("стрілки перемикають по колу і переносять фокус", () => {
    render(<Harness />);
    const group = screen.getByRole("radiogroup");
    fireEvent.keyDown(group, { key: "ArrowRight" });
    const second = screen.getByRole("radio", { name: "Назад" });
    expect(second.getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(second);

    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: "Вперед" }).getAttribute("aria-checked")).toBe("true");

    fireEvent.keyDown(group, { key: "ArrowLeft" });
    expect(screen.getByRole("radio", { name: "Назад" }).getAttribute("aria-checked")).toBe("true");
  });

  it("Home / End", () => {
    render(<Harness />);
    const group = screen.getByRole("radiogroup");
    fireEvent.keyDown(group, { key: "End" });
    expect(screen.getByRole("radio", { name: "Назад" }).getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(group, { key: "Home" });
    expect(screen.getByRole("radio", { name: "Вперед" }).getAttribute("aria-checked")).toBe("true");
  });
});
