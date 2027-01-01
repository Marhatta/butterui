import type { Metadata } from "next";
import { Gallery } from "@/app/components/_components/gallery/gallery";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Dot } from "@/shell/dot";
import { PageShell } from "@/shell/page-shell";
import site from "@/shell/site.module.css";

export const metadata: Metadata = {
  title: "Components",
  description:
    "Every ButterUI component, live. Open one for its states and code.",
  alternates: { canonical: "/components" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Components",
    description:
      "Every ButterUI component, live. Open one for its states and code.",
    url: "/components",
    images: "/opengraph-image",
  },
};

export default function ComponentsPage() {
  return (
    <PageShell>
      <div className={cn(site.wrap, "pb-24")}>
        <header className="pt-14 pb-10 sm:pt-20 sm:pb-12">
          <h1 className="font-heading text-title">
            Components
            <Dot />
          </h1>
          <p className="mt-3 text-butterui-muted text-lg">
            Every one is live. Try it right here, then open it for the code.
          </p>
        </header>
        <Gallery />
      </div>
    </PageShell>
  );
}
