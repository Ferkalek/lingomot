import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { INSTALL_DISMISSED_KEY, resetInstallStateForTests, startInstallCapture } from "@/lib/pwa/install";
import { InstallPrompt } from "./InstallPrompt";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1";

function installEvent(outcome: "accepted" | "dismissed" = "accepted") {
  const event = new Event("beforeinstallprompt", { cancelable: true }) as Event & {
    prompt: ReturnType<typeof vi.fn>;
    userChoice: Promise<{ outcome: string }>;
  };
  event.prompt = vi.fn(async () => undefined);
  event.userChoice = Promise.resolve({ outcome });
  return event;
}

beforeEach(() => {
  window.localStorage.clear();
  resetInstallStateForTests();
});
afterEach(() => vi.unstubAllGlobals());

describe("InstallPrompt", () => {
  it("за замовчуванням (десктоп без події) нічого не показує", () => {
    startInstallCapture();
    const { container } = render(<InstallPrompt />);
    expect(container.innerHTML).toBe("");
  });

  it("Chrome/Android: після beforeinstallprompt з'являється кнопка; клік викликає prompt() і ховає пропозицію", async () => {
    startInstallCapture();
    render(<InstallPrompt />);
    const event = installEvent();
    act(() => {
      window.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true); // браузер не показує власний банер
    expect(screen.getByText(t.pwa.install.title)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: t.pwa.install.action }));
    await waitFor(() => expect(event.prompt).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByText(t.pwa.install.title)).toBeNull());
  });

  it("подія, що прийшла до відкриття сторінки колод, не губиться", () => {
    startInstallCapture();
    act(() => {
      window.dispatchEvent(installEvent());
    });
    render(<InstallPrompt />);
    expect(screen.getByRole("button", { name: t.pwa.install.action })).toBeTruthy();
  });

  it("відмова в системному вікні ховає кнопку (подію можна використати лише раз)", async () => {
    startInstallCapture();
    render(<InstallPrompt />);
    act(() => {
      window.dispatchEvent(installEvent("dismissed"));
    });
    fireEvent.click(screen.getByRole("button", { name: t.pwa.install.action }));
    await waitFor(() => expect(screen.queryByText(t.pwa.install.title)).toBeNull());
  });

  it("закриття запам'ятовується між запусками", () => {
    startInstallCapture();
    const { unmount } = render(<InstallPrompt />);
    act(() => {
      window.dispatchEvent(installEvent());
    });
    fireEvent.click(screen.getByRole("button", { name: t.common.close }));
    expect(screen.queryByText(t.pwa.install.title)).toBeNull();
    expect(window.localStorage.getItem(INSTALL_DISMISSED_KEY)).toBe("1");

    unmount();
    resetInstallStateForTests(); // «новий запуск»
    startInstallCapture();
    render(<InstallPrompt />);
    act(() => {
      window.dispatchEvent(installEvent());
    });
    expect(screen.queryByText(t.pwa.install.title)).toBeNull();
  });

  it("appinstalled ховає пропозицію", () => {
    startInstallCapture();
    render(<InstallPrompt />);
    act(() => {
      window.dispatchEvent(installEvent());
    });
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    expect(screen.queryByText(t.pwa.install.title)).toBeNull();
  });

  it("iOS (Safari): підказка «Поділитися → На екран “Додому”» без кнопки", () => {
    vi.stubGlobal("navigator", { userAgent: IPHONE, platform: "iPhone", maxTouchPoints: 5 });
    startInstallCapture();
    render(<InstallPrompt />);
    expect(screen.getByText(t.pwa.install.iosText)).toBeTruthy();
    expect(screen.queryByRole("button", { name: t.pwa.install.action })).toBeNull();
  });

  it("уже встановлений застосунок (standalone) нічого не показує", () => {
    vi.stubGlobal("navigator", { userAgent: IPHONE, platform: "iPhone", maxTouchPoints: 5, standalone: true });
    startInstallCapture();
    const { container } = render(<InstallPrompt />);
    expect(container.innerHTML).toBe("");
  });
});