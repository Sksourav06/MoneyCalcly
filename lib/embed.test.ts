import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import {
  EMBED_CREDIT_TEXT,
  embedSnippet,
  EMBED_DEFAULT_HEIGHT,
} from "@/components/calculators/embedSnippet";

describe("embed widgets", () => {
  const snippet = embedSnippet(
    "https://clearmoneycalcs.com/embed/loan-calculator",
    "Loan Calculator",
  );

  it("is an iframe to the widget with a title and a starting height", () => {
    expect(snippet).toContain('<iframe src="https://clearmoneycalcs.com/embed/loan-calculator"');
    expect(snippet).toContain('title="Loan Calculator"');
    expect(snippet).toContain(`height="${EMBED_DEFAULT_HEIGHT}"`);
  });

  it("only resizes from messages sent by its own iframe", () => {
    expect(snippet).toContain("e.source===f.contentWindow");
    expect(snippet).toContain("document.currentScript.previousElementSibling");
  });

  it("escapes quotes in the title", () => {
    expect(embedSnippet("https://x.test/embed/a", 'A "b" c')).toContain(
      'title="A &quot;b&quot; c"',
    );
  });

  it("adds an optional nofollow credit link after the resize script", () => {
    expect(snippet).not.toContain("<a ");
    const withCredit = embedSnippet(
      "https://clearmoneycalcs.com/embed/raise-calculator",
      "Raise Calculator",
      "https://clearmoneycalcs.com/salary/raise-calculator",
    );
    expect(withCredit).toContain(
      `<a href="https://clearmoneycalcs.com/salary/raise-calculator" rel="nofollow" target="_blank">${EMBED_CREDIT_TEXT}</a>`,
    );
    expect(EMBED_CREDIT_TEXT).toBe("Calculator by ClearMoney Calcs");
    // The resize script finds the iframe as its previous sibling, so the credit must come after.
    expect(withCredit.indexOf("</script>")).toBeLessThan(withCredit.indexOf("<a "));
  });

  it("escapes the credit URL", () => {
    expect(embedSnippet("https://x.test/embed/a", "A", 'https://x.test/?a=1&b="2"')).toContain(
      'href="https://x.test/?a=1&amp;b=&quot;2&quot;"',
    );
  });

  it("keeps /embed pages out of the sitemap", () => {
    expect(sitemap().some((e) => e.url.includes("/embed/"))).toBe(false);
  });
});
