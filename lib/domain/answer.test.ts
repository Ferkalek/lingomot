import { describe, expect, it } from "vitest";
import { checkAnswer, expectedAnswer, normalizeAnswer } from "./answer";

describe("normalizeAnswer", () => {
  it("нижній регістр, обрізання й згортання пробілів", () => {
    expect(normalizeAnswer("  To   RUN  ")).toBe("to run");
    expect(normalizeAnswer("to\t run\n")).toBe("to run");
  });

  it("крапки й коми замінюються пробілом у всьому тексті", () => {
    expect(normalizeAnswer("Hello, world.")).toBe("hello world");
    expect(normalizeAnswer("a.b,c")).toBe("a b c");
    expect(normalizeAnswer("one,two")).toBe("one two");
  });

  it("інші знаки, апостроф і дефіс не чіпаються", () => {
    expect(normalizeAnswer("Don't! well-known? a;b")).toBe("don't! well-known? a;b");
  });

  it("діакритика зберігається", () => {
    expect(normalizeAnswer("Łódź")).toBe("łódź");
  });

  it("NFC: розкладена й складена форми однакові", () => {
    expect(normalizeAnswer("e\u0301")).toBe(normalizeAnswer("\u00e9"));
  });
});

describe("checkAnswer", () => {
  it("порожнє поле → empty (також лише пробіли чи розділові . ,)", () => {
    expect(checkAnswer("", "бігти")).toBe("empty");
    expect(checkAnswer("   \t", "бігти")).toBe("empty");
    expect(checkAnswer(" . , ", "бігти")).toBe("empty");
  });

  it("збіг ігнорує регістр, пробіли, крапки й коми", () => {
    expect(checkAnswer("  Бігти ", "бігти")).toBe("match");
    expect(checkAnswer("to  run", "To run.")).toBe("match");
    expect(checkAnswer("так, ні", "так ні")).toBe("match");
  });

  it("слова й порядок мають збігатися цілком", () => {
    expect(checkAnswer("run to", "to run")).toBe("none");
    expect(checkAnswer("to", "to run")).toBe("none");
    expect(checkAnswer("to run fast", "to run")).toBe("none");
  });

  it("синоніми й часткові збіги — none", () => {
    expect(checkAnswer("бігати", "бігти")).toBe("none");
  });

  it("діакритика, апостроф і дефіс враховуються до літери", () => {
    expect(checkAnswer("lodz", "łódź")).toBe("none");
    expect(checkAnswer("ł", "l")).toBe("none");
    expect(checkAnswer("don't", "dont")).toBe("none");
    expect(checkAnswer("well known", "well-known")).toBe("none");
    expect(checkAnswer("Well-Known", "well-known")).toBe("match");
  });

  it("NFC-еквівалентні рядки збігаються", () => {
    expect(checkAnswer("caf\u00e9", "cafe\u0301")).toBe("match");
  });
});

describe("expectedAnswer", () => {
  const card = { term: "to run", translation: "бігти" };
  it("forward → переклад, reverse → слово", () => {
    expect(expectedAnswer(card, "forward")).toBe("бігти");
    expect(expectedAnswer(card, "reverse")).toBe("to run");
  });
});
