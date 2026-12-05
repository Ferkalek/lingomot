import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { Dialog } from "./Dialog";

function setup(open: boolean) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  const view = render(
    <Dialog open={open} title="Видалити слово?" confirmLabel="Видалити" onConfirm={onConfirm} onCancel={onCancel}>
      Слово буде видалено разом із прогресом.
    </Dialog>,
  );
  return { ...view, onConfirm, onCancel };
}

describe("Dialog", () => {
  it("закритий: не показується", () => {
    setup(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("відкритий: має назву й опис, кнопки «Скасувати» (перша) і дія", () => {
    setup(true);
    const dialog = screen.getByRole("dialog", { name: "Видалити слово?" });
    expect(dialog.getAttribute("aria-describedby")).toBeTruthy();
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual([t.common.cancel, "Видалити"]);
  });

  it("реагує на зміну open", () => {
    const { rerender, onConfirm, onCancel } = setup(false);
    rerender(
      <Dialog open title="Видалити слово?" confirmLabel="Видалити" onConfirm={onConfirm} onCancel={onCancel}>
        Текст
      </Dialog>,
    );
    expect(screen.getByRole("dialog")).toBeTruthy();
    rerender(
      <Dialog open={false} title="Видалити слово?" confirmLabel="Видалити" onConfirm={onConfirm} onCancel={onCancel}>
        Текст
      </Dialog>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("кнопки викликають onCancel / onConfirm", () => {
    const { onConfirm, onCancel } = setup(true);
    fireEvent.click(screen.getByRole("button", { name: t.common.cancel }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Видалити" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("Esc (подія cancel) не закриває сам, а викликає onCancel", () => {
    const { onCancel } = setup(true);
    const dialog = screen.getByRole("dialog");
    const event = new Event("cancel", { cancelable: true });
    dialog.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
