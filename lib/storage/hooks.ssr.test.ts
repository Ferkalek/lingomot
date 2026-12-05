// @vitest-environment node
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { useCards, useDecks } from "./hooks";

describe("хуки на сервері (SSR)", () => {
  it("не звертаються до IndexedDB і повертають undefined (завантаження)", () => {
    function Probe() {
      const decks = useDecks();
      const cards = useCards("x");
      return createElement("p", null, `${decks === undefined}-${cards === undefined}`);
    }
    expect(renderToString(createElement(Probe))).toContain("true-true");
  });
});
