import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AddIcon } from "@/components/icons";
import { Button } from "./Button";

describe("Button", () => {
  it("за замовчуванням type=button і викликає onClick", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Ok</Button>);
    const button = screen.getByRole("button", { name: "Ok" });
    expect(button.getAttribute("type")).toBe("button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("disabled: aria-disabled, лишається фокусованою, клік ігнорується", () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Ok
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Ok" });
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.hasAttribute("disabled")).toBe(false);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("iconOnly: доступна назва з aria-label, без тексту", () => {
    render(<Button iconOnly icon={<AddIcon />} aria-label="Додати" />);
    const button = screen.getByRole("button", { name: "Додати" });
    expect(button.textContent).toBe("");
  });

  it("з href — посилання; disabled посилання не переходить", () => {
    const { rerender } = render(<Button href="/settings">Go</Button>);
    expect(screen.getByRole("link", { name: "Go" }).getAttribute("href")).toBe("/settings");

    rerender(
      <Button href="/settings" disabled>
        Go
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Go" });
    expect(link.getAttribute("aria-disabled")).toBe("true");
    expect(link.getAttribute("tabindex")).toBe("-1");
  });

  it("size=sm: compact-висота й менший шрифт; за замовчуванням — звичайний розмір", () => {
    render(
      <>
        <Button size="sm">Мала</Button>
        <Button>Звичайна</Button>
        <Button size="sm" iconOnly icon={<span />} aria-label="Іконка" />
      </>,
    );
    const small = screen.getByRole("button", { name: "Мала" }).className;
    expect(small).toContain("h-control-sm");
    expect(small).toContain("text-sm");
    expect(small).toContain("px-4");
    expect(small).not.toContain("h-control ");
    const normal = screen.getByRole("button", { name: "Звичайна" }).className;
    expect(normal).toContain("h-control");
    expect(normal).not.toContain("h-control-sm");
    expect(screen.getByRole("button", { name: "Іконка" }).className).toContain("w-control-sm");
  });
});