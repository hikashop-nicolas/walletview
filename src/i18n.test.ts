import { readdirSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initLocale, setLocale, translator } from "./i18n";
import en from "./locales/en";

const codes = readdirSync(new URL("./locales", import.meta.url)).filter((f) => !f.includes(".test.")).map((f) => f.replace(".ts", ""));
const placeholders = (s: string): string[] => (s.match(/\{\w+\}/g) ?? []).sort();
const dict = async (code: string): Promise<Record<string, string>> => (await import(`./locales/${code}.ts`)).default;
const text = (): string => translator()("details");
afterEach(async () => {
  vi.unstubAllGlobals();
  await setLocale("en");
});

describe("languages", () => {
  it.each(codes)("%s has the English texts and their placeholders", async (code) => {
    const d = await dict(code);
    expect(Object.keys(d).sort()).toEqual(Object.keys(en).sort());
    for (const [k, v] of Object.entries(en)) {
      expect(d[k], `${code}.${k}`).toBeTruthy();
      expect(placeholders(d[k]!), `${code}.${k}`).toEqual(placeholders(v));
    }
  });

  it.each(codes)("%s loads when chosen", async (code) => {
    await setLocale(code);
    expect(text()).toBe((await dict(code)).details);
  });

  it("follows the browser, and keeps English for an unknown language", async () => {
    vi.stubGlobal("navigator", { languages: ["xx", "pt-BR", "fr"] });
    await setLocale(null);
    await initLocale();
    expect(text()).toBe((await dict("pt")).details);
    await setLocale("xx");
    expect(text()).toBe(en.details);
  });

  it("lets the last of two switches win", async () => {
    await Promise.all([setLocale("ja"), setLocale("en")]);
    expect(text()).toBe(en.details);
  });
});
