import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { absoluteUrl, SITE_NAME, SITE_OWNER } from "@/lib/site";
import type { ToolSource } from "@/lib/toolSources";

/** "By Sourav", linked to the About page. */
export function Byline() {
  return (
    <span className="flex items-center gap-1.5">
      <Icon name="user" className="size-4 text-accent" />
      By{" "}
      <Link href="/about" rel="author" className="font-medium text-accent hover:underline">
        {SITE_OWNER.name}
      </Link>
    </span>
  );
}

/** Clickable list of official sources, each opening in a new tab. */
export function SourceList({ sources }: { sources: readonly ToolSource[] }) {
  return (
    <ul className="mt-2 space-y-2">
      {sources.map((s) => (
        <li key={s.url}>
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            {s.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** schema.org author and publisher shared by WebApplication and Article data. */
export const authorJsonLd = {
  "@type": "Person",
  name: SITE_OWNER.name,
  url: absoluteUrl("/about"),
};

export const publisherJsonLd = {
  "@type": "Organization",
  name: SITE_NAME,
  url: absoluteUrl("/"),
  logo: { "@type": "ImageObject", url: absoluteUrl("/icon.png") },
};
