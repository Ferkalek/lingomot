import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadTextFile } from "./download";

afterEach(() => vi.restoreAllMocks());

describe("downloadTextFile", () => {
  it("створює тимчасове посилання з іменем файлу, клікає й прибирає все за собою", async () => {
    let blob: Blob | undefined;
    Object.assign(URL, {
      createObjectURL: vi.fn((b: Blob) => {
        blob = b;
        return "blob:test";
      }),
      revokeObjectURL: vi.fn(),
    });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    downloadTextFile("a.json", '{"x":1}');

    const clicked = click.mock.contexts[0] as HTMLAnchorElement | undefined;
    expect(click).toHaveBeenCalledTimes(1);
    expect(clicked?.download).toBe("a.json");
    expect(clicked?.getAttribute("href")).toBe("blob:test");
    expect(await blob?.text()).toBe('{"x":1}');
    expect(blob?.type).toBe("application/json");
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
    expect(document.querySelector("a[download]")).toBeNull();
  });
});