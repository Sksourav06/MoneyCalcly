import { EMBED_HEIGHT_KEY } from "./EmbedContext";

/** Starting height; the script below resizes the iframe to fit once the widget loads. */
export const EMBED_DEFAULT_HEIGHT = 1100;

/** Text of the optional credit link placed under the iframe. */
export const EMBED_CREDIT_TEXT = "Calculator by ClearMoney Calcs";

const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

/**
 * HTML another site pastes to embed a calculator: the iframe, plus a tiny optional script that
 * sizes it to the widget's reported height. The script only accepts messages from that iframe.
 * With creditUrl, a "Calculator by ClearMoney Calcs" link follows; it is rel="nofollow" so the
 * embed never passes link equity (Google treats widget links without it as a link scheme).
 */
export function embedSnippet(src: string, title: string, creditUrl?: string): string {
  const safeTitle = title.replace(/"/g, "&quot;");
  const credit = creditUrl
    ? `
<p style="margin:4px 0 0;font:12px/1.4 sans-serif"><a href="${escapeAttr(creditUrl)}" rel="nofollow" target="_blank">${EMBED_CREDIT_TEXT}</a></p>`
    : "";
  return (
    `<iframe src="${src}" title="${safeTitle}" width="100%" height="${EMBED_DEFAULT_HEIGHT}" style="border:0;max-width:100%" loading="lazy"></iframe>\n` +
    `<script>(function(f){addEventListener("message",function(e){if(e.source===f.contentWindow&&e.data&&e.data.${EMBED_HEIGHT_KEY})f.style.height=e.data.${EMBED_HEIGHT_KEY}+"px"})})(document.currentScript.previousElementSibling)</script>` +
    credit
  );
}
