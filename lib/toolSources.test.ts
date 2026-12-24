import { describe, expect, it } from "vitest";
import { TOOL_SOURCES } from "./toolSources";
import { tools } from "./tools";

// Government, regulator and official statistics hosts only.
const OFFICIAL =
  /^https:\/\/([a-z0-9-]+\.)*(gov|gov\.uk|canada\.ca|bankofengland\.co\.uk|ons\.gov\.uk|investor\.gov|opm\.gov|studentaid\.gov)(\/|$)/;

describe("tool sources", () => {
  for (const tool of tools) {
    it(`${tool.slug} lists official sources`, () => {
      const sources = TOOL_SOURCES[tool.slug] ?? [];
      expect(sources.length).toBeGreaterThan(0);
      for (const s of sources) {
        expect(s.url, s.url).toMatch(OFFICIAL);
        expect(s.label.length).toBeGreaterThan(5);
      }
      expect(new Set(sources.map((s) => s.url)).size).toBe(sources.length);
    });
  }

  it("has no entries for unknown tools", () => {
    const slugs = new Set(tools.map((t) => t.slug));
    for (const slug of Object.keys(TOOL_SOURCES)) expect(slugs.has(slug), slug).toBe(true);
  });
});
