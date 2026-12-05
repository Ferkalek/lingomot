import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toast } from "./Toast";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("Toast", () => {
  it("показує повідомлення з role=status", () => {
    render(<Toast message="Збережено" onDismiss={() => {}} />);
    expect(screen.getByRole("status").textContent).toContain("Збережено");
  });

  it("зникає через 4 с", () => {
    const onDismiss = vi.fn();
    render(<Toast message="Збережено" onDismiss={onDismiss} />);
    act(() => void vi.advanceTimersByTime(3999));
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(1));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("на паузі, поки на ньому курсор, і відновлюється після", () => {
    const onDismiss = vi.fn();
    render(<Toast message="Збережено" onDismiss={onDismiss} />);
    const toast = screen.getByRole("status");
    fireEvent.mouseEnter(toast);
    act(() => void vi.advanceTimersByTime(10_000));
    expect(onDismiss).not.toHaveBeenCalled();
    fireEvent.mouseLeave(toast);
    act(() => void vi.advanceTimersByTime(4000));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("одна дія: кнопка з'являється лише з підписом і обробником", () => {
    const onAction = vi.fn();
    const { rerender } = render(<Toast message="Є оновлення" onDismiss={() => {}} />);
    expect(screen.queryByRole("button")).toBeNull();

    rerender(<Toast message="Є оновлення" actionLabel="Оновити" onAction={onAction} onDismiss={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Оновити" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
