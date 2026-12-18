import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PERSIST_FLAG_KEY } from "@/lib/storage/persist";
import { AppBootstrap } from "./AppBootstrap";

beforeEach(() => window.localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe("AppBootstrap", () => {
  it("нічого не рендерить, ставить lang і просить persist один раз", async () => {
    const persist = vi.fn().mockResolvedValue(true);
    vi.stubGlobal("navigator", { language: "uk-UA", languages: ["uk-UA"], storage: { persist } });
    document.documentElement.lang = "";

    const { container, unmount } = render(<AppBootstrap />);
    expect(container.innerHTML).toBe("");
    expect(document.documentElement.lang).toBe("uk");
    await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1));
    expect(window.localStorage.getItem(PERSIST_FLAG_KEY)).toBe("1");

    unmount();
    render(<AppBootstrap />); // «повторний запуск»
    await Promise.resolve();
    expect(persist).toHaveBeenCalledTimes(1);
  });
});
