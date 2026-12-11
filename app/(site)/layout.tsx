import type { Metadata } from "next";
import { Suspense } from "react";
import { Analytics } from "@/components/analytics/Analytics";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { ADSENSE_CLIENT } from "@/lib/ads";
import { GA_ID } from "@/lib/analytics";

// Site chrome and analytics. GA4 loads only when GA_ID passes the gate in lib/analytics.ts
// (GA4_VERIFIED_STREAM_ID set in Vercel, see docs/ga4-privacy.md); otherwise nothing loads.
export const metadata: Metadata = {
  // Publisher verification is independent of advertising delivery.
  other: {
    ...(ADSENSE_CLIENT && { "google-adsense-account": ADSENSE_CLIENT }),
    // Pinterest site ownership verification (public by design).
    "p:domain_verify": "2f1dd075ee0192853d29bbf97d468488",
  },
};

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteChrome>{children}</SiteChrome>
      <Suspense fallback={null}>
        <Analytics gaId={GA_ID} />
      </Suspense>
    </>
  );
}
