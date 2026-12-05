import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FolderOffIcon } from "@/components/icons";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("показує заголовок, опис і дію", () => {
    render(
      <EmptyState
        icon={<FolderOffIcon className="size-8" />}
        title="Колод ще немає"
        description="Створіть першу колоду."
        action={<Button href="/import">Створити</Button>}
      />,
    );
    expect(screen.getByRole("heading", { name: "Колод ще немає" })).toBeTruthy();
    expect(screen.getByText("Створіть першу колоду.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Створити" })).toBeTruthy();
  });

  it("опис і дія необов'язкові", () => {
    render(<EmptyState icon={<FolderOffIcon />} title="Порожньо" />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
