import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { FlashCard } from "./FlashCard";

const card = { term: "to run", translation: "бігти" };

function setup(props: Partial<React.ComponentProps<typeof FlashCard>> = {}) {
  const onValueChange = vi.fn();
  const onCheck = vi.fn();
  render(
    <FlashCard card={card} direction="forward" value="" onValueChange={onValueChange} revealed={false} onCheck={onCheck} {...props} />,
  );
  return { onValueChange, onCheck };
}

describe("FlashCard", () => {
  it("forward показує слово, reverse — переклад, з підписом", () => {
    const { unmount } = render(
      <FlashCard card={card} direction="forward" value="" onValueChange={() => undefined} revealed={false} onCheck={() => undefined} />,
    );
    expect(screen.getByText("to run")).toBeTruthy();
    expect(screen.getByText(t.study.promptLabel.forward)).toBeTruthy();
    unmount();

    setup({ direction: "reverse" });
    expect(screen.getByText("бігти")).toBeTruthy();
    expect(screen.getByText(t.study.promptLabel.reverse)).toBeTruthy();
  });

  it("поле відповіді необов'язкове; введення викликає onValueChange", () => {
    const { onValueChange } = setup();
    fireEvent.change(screen.getByLabelText(t.study.inputLabel), { target: { value: "бі" } });
    expect(onValueChange).toHaveBeenCalledWith("бі");
  });

  it("«Перевірити» і відправка форми (Enter) викликають onCheck", () => {
    const { onCheck } = setup();
    fireEvent.click(screen.getByRole("button", { name: t.study.check }));
    expect(onCheck).toHaveBeenCalledTimes(1);
    fireEvent.submit(screen.getByLabelText(t.study.inputLabel));
    expect(onCheck).toHaveBeenCalledTimes(2);
  });

  it("після перевірки: немає поля й кнопки, є правильна відповідь; збіг", () => {
    setup({ value: " Бігти. ", revealed: true });
    expect(screen.queryByLabelText(t.study.inputLabel)).toBeNull();
    expect(screen.queryByRole("button", { name: t.study.check })).toBeNull();
    expect(screen.getByRole("status").textContent).toContain(t.study.result.match);
    expect(screen.getByText(t.study.answerLabel.forward)).toBeTruthy();
  });

  it("після перевірки: не збігається; reverse порівнює зі словом", () => {
    setup({ direction: "reverse", value: "to walk", revealed: true });
    expect(screen.getByRole("status").textContent).toContain(t.study.result.none);
    expect(screen.getByText(t.study.answerLabel.reverse)).toBeTruthy();
  });

  it("порожня відповідь: лише правильна відповідь, без порівняння", () => {
    setup({ value: "   ", revealed: true });
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getAllByText("бігти").length).toBeGreaterThan(0);
  });

  it("lang: на слові в forward і на правильній відповіді в reverse (іноземна сторона)", () => {
    const { unmount } = render(
      <FlashCard card={card} direction="forward" value="" onValueChange={() => undefined} revealed={false} onCheck={() => undefined} lang="en" />,
    );
    expect(screen.getByText("to run").getAttribute("lang")).toBe("en");
    unmount();

    render(<FlashCard card={card} direction="reverse" value="to run" onValueChange={() => undefined} revealed onCheck={() => undefined} lang="en" />);
    expect(screen.getByText("бігти").getAttribute("lang")).toBeNull(); // слово-запитання — переклад
    expect(screen.getAllByText("to run").every((el) => el.getAttribute("lang") === "en")).toBe(true);
  });

  it("без lang атрибута немає", () => {
    setup();
    expect(screen.getByText("to run").getAttribute("lang")).toBeNull();
  });
});