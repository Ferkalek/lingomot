import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { Notice } from "./Notice";

describe("Notice", () => {
  it("error має role=alert, success/info — status", () => {
    const { rerender } = render(<Notice variant="error" title="Помилка" />);
    expect(screen.getByRole("alert").textContent).toContain("Помилка");

    rerender(<Notice variant="success" title="Збережено" />);
    expect(screen.getByRole("status").textContent).toContain("Збережено");

    rerender(<Notice title="Довідка" />);
    expect(screen.getByRole("status").textContent).toContain("Довідка");
  });

  it("role можна перевизначити (AnswerCheck: error зі status)", () => {
    render(<Notice variant="error" role="status" title="Не збігається" />);
    expect(screen.getByRole("status")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("показує додатковий текст", () => {
    render(
      <Notice title="Заголовок">
        <span>Деталі</span>
      </Notice>,
    );
    expect(screen.getByText("Деталі")).toBeTruthy();
  });

  it("кнопка закриття з'являється лише з onClose", () => {
    const onClose = vi.fn();
    const { rerender } = render(<Notice title="Заголовок" />);
    expect(screen.queryByRole("button")).toBeNull();

    rerender(<Notice title="Заголовок" onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: t.common.close }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
