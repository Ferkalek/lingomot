import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import { AnswerCheck } from "./AnswerCheck";

describe("AnswerCheck", () => {
  it("збігається: success-сповіщення зі status, рядок відповіді й правильна відповідь", () => {
    render(<AnswerCheck result="match" input=" Бігти. " expected="бігти" direction="forward" />);
    expect(screen.getByRole("status").textContent).toContain(t.study.result.match);
    expect(screen.getByRole("status").className).toContain("bg-primary-tint");
    expect(screen.getByText(t.study.yourAnswer.replace("{answer}", "Бігти."))).toBeTruthy();
    expect(screen.getByText(t.study.answerLabel.forward)).toBeTruthy();
    expect(screen.getByText("бігти")).toBeTruthy();
  });

  it("не збігається: error-вигляд, але role=status (не alert)", () => {
    render(<AnswerCheck result="none" input="ходити" expected="бігти" direction="forward" />);
    const notice = screen.getByRole("status");
    expect(notice.textContent).toContain(t.study.result.none);
    expect(notice.className).toContain("bg-error-surface");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("порожнє поле: порівняння не показується, лише правильна відповідь", () => {
    render(<AnswerCheck result="empty" input="" expected="to run" direction="reverse" />);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByText(/Твоя відповідь/)).toBeNull();
    expect(screen.getByText(t.study.answerLabel.reverse)).toBeTruthy();
    expect(screen.getByText("to run")).toBeTruthy();
  });
});