import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LinkIcon } from "@/components/icons";
import { Input } from "./Input";
import { Select } from "./Select";
import { Textarea } from "./Textarea";

describe("Field (Input / Textarea / Select)", () => {
  it("зв'язує підпис із полем", () => {
    render(<Input label="Назва колоди" />);
    expect(screen.getByLabelText("Назва колоди").tagName).toBe("INPUT");
  });

  it("без помилки: немає aria-invalid; підказка зв'язана через aria-describedby", () => {
    render(<Input label="Мова" hint="Наприклад: англійська" />);
    const input = screen.getByLabelText("Мова");
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    const hint = document.getElementById(input.getAttribute("aria-describedby") ?? "");
    expect(hint?.textContent).toBe("Наприклад: англійська");
  });

  it("з помилкою: aria-invalid і текст помилки під полем в aria-describedby (помилка першою)", () => {
    render(<Input label="Слово" hint="Підказка" error="Заповніть поле або видаліть рядок" />);
    const input = screen.getByLabelText("Слово");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const ids = (input.getAttribute("aria-describedby") ?? "").split(" ");
    expect(ids).toHaveLength(2);
    expect(document.getElementById(ids[0] ?? "")?.textContent).toBe("Заповніть поле або видаліть рядок");
    expect(document.getElementById(ids[1] ?? "")?.textContent).toBe("Підказка");
  });

  it("Input з іконкою лишається доступним за підписом", () => {
    render(<Input label="Посилання" icon={<LinkIcon />} />);
    expect(screen.getByLabelText("Посилання")).toBeTruthy();
  });

  it("Textarea: за замовчуванням 8 рядків", () => {
    render(<Textarea label="Текст" />);
    expect(screen.getByLabelText("Текст").getAttribute("rows")).toBe("8");
  });

  it("Select: показує варіанти й дає вибрати значення", () => {
    render(
      <Select label="Колода" defaultValue="b">
        <option value="a">A</option>
        <option value="b">B</option>
      </Select>,
    );
    const select = screen.getByLabelText("Колода") as HTMLSelectElement;
    expect(select.options).toHaveLength(2);
    expect(select.value).toBe("b");
  });

  it("Input віддає ref на <input>", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input label="Слово" ref={ref} />);
    expect(ref.current).toBe(screen.getByLabelText("Слово"));
  });

  it("labelClassName додається до підпису", () => {
    render(<Input label="Переклад" labelClassName="sm:sr-only" />);
    const label = document.querySelector("label");
    expect(label?.className).toContain("sm:sr-only");
    expect(label?.className).toContain("font-semibold");
  });
});