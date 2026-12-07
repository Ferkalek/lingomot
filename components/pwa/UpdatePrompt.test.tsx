import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { UPDATE_CHECK_INTERVAL_MS } from "@/lib/pwa/use-update";
import { UpdatePrompt } from "./UpdatePrompt";

const mocks = vi.hoisted(() => ({ serwist: null as unknown, reload: vi.fn() }));
vi.mock("@serwist/turbopack/react", () => ({ useSerwist: () => ({ serwist: mocks.serwist }) }));
vi.mock("@/lib/pwa/reload", () => ({ reloadPage: mocks.reload }));

function fakeSerwist() {
  const handlers = new Map<string, Set<() => void>>();
  return {
    handlers,
    addEventListener: vi.fn((type: string, cb: () => void) => {
      if (!handlers.has(type)) handlers.set(type, new Set());
      handlers.get(type)!.add(cb);
    }),
    removeEventListener: vi.fn((type: string, cb: () => void) => handlers.get(type)?.delete(cb)),
    messageSkipWaiting: vi.fn(),
    update: vi.fn(async () => undefined),
    emit(type: string) {
      handlers.get(type)?.forEach((cb) => cb());
    },
  };
}

beforeEach(() => {
  mocks.reload.mockClear();
  vi.useFakeTimers({ toFake: ["Date"] });
});
afterEach(() => vi.useRealTimers());

describe("UpdatePrompt", () => {
  it("без service worker (dev) нічого не показує", () => {
    mocks.serwist = null;
    const { container } = render(<UpdatePrompt />);
    expect(container.innerHTML).toBe("");
  });

  it("показується лише після події waiting", () => {
    const sw = fakeSerwist();
    mocks.serwist = sw;
    render(<UpdatePrompt />);
    expect(screen.queryByText(t.pwa.update.title)).toBeNull();
    act(() => sw.emit("waiting"));
    expect(screen.getByText(t.pwa.update.title)).toBeTruthy();
    expect(screen.getByRole("status")).toBeTruthy();
  });

  it("«Оновити» активує нову версію й перезавантажує сторінку лише після controlling", () => {
    const sw = fakeSerwist();
    mocks.serwist = sw;
    render(<UpdatePrompt />);
    act(() => sw.emit("waiting"));
    fireEvent.click(screen.getByRole("button", { name: t.pwa.update.action }));
    expect(sw.messageSkipWaiting).toHaveBeenCalledTimes(1);
    expect(mocks.reload).not.toHaveBeenCalled();
    act(() => sw.emit("controlling"));
    expect(mocks.reload).toHaveBeenCalledTimes(1);
  });

  it("відписується при демонтажі", () => {
    const sw = fakeSerwist();
    mocks.serwist = sw;
    const { unmount } = render(<UpdatePrompt />);
    unmount();
    expect(sw.handlers.get("waiting")?.size ?? 0).toBe(0);
  });

  it("перевіряє нову версію при поверненні до застосунку, не частіше за інтервал", () => {
    const sw = fakeSerwist();
    mocks.serwist = sw;
    render(<UpdatePrompt />);
    const visible = () => document.dispatchEvent(new Event("visibilitychange"));
    vi.setSystemTime(new Date("2026-12-07T10:00:00Z"));
    visible();
    expect(sw.update).toHaveBeenCalledTimes(1);
    vi.setSystemTime(new Date("2026-12-07T10:01:00Z"));
    visible();
    expect(sw.update).toHaveBeenCalledTimes(1);
    vi.setSystemTime(new Date(new Date("2026-12-07T10:00:00Z").getTime() + UPDATE_CHECK_INTERVAL_MS + 1000));
    visible();
    expect(sw.update).toHaveBeenCalledTimes(2);
  });

  it("помилка перевірки (немає мережі) не ламає застосунок", async () => {
    const sw = fakeSerwist();
    sw.update.mockRejectedValueOnce(new Error("offline"));
    mocks.serwist = sw;
    render(<UpdatePrompt />);
    vi.setSystemTime(new Date("2026-12-07T12:00:00Z"));
    document.dispatchEvent(new Event("visibilitychange"));
    await Promise.resolve();
    expect(sw.update).toHaveBeenCalledTimes(1);
  });
});