// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const publicDir = join(process.cwd(), "public");
const manifest = JSON.parse(readFileSync(join(publicDir, "manifest.webmanifest"), "utf-8")) as {
  id: string;
  name: string;
  short_name: string;
  lang: string;
  display: string;
  start_url: string;
  scope: string;
  theme_color: string;
  background_color: string;
  icons: { src: string; sizes: string; type: string; purpose: string }[];
};

function pngSize(path: string): [number, number] {
  const buf = readFileSync(path);
  expect(buf.subarray(1, 4).toString()).toBe("PNG");
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

describe("manifest.webmanifest", () => {
  it("основні поля (03-architecture)", () => {
    expect(manifest).toMatchObject({
      name: "Lingomot",
      short_name: "Lingomot",
      lang: "uk",
      display: "standalone",
      start_url: "/",
      scope: "/",
      theme_color: "#f6faf6",
      background_color: "#f6faf6",
    });
  });

  it("іконки 192/512 і maskable 512 існують і мають заявлений розмір", () => {
    const purposes = manifest.icons.map((i) => `${i.sizes}:${i.purpose}`).sort();
    expect(purposes).toEqual(["192x192:any", "512x512:any", "512x512:maskable"]);
    for (const icon of manifest.icons) {
      const [w, h] = icon.sizes.split("x").map(Number);
      expect(pngSize(join(publicDir, icon.src))).toEqual([w, h]);
    }
  });

  it("apple-touch-icon 180×180", () => {
    expect(pngSize(join(publicDir, "icons/apple-touch-icon.png"))).toEqual([180, 180]);
  });
});