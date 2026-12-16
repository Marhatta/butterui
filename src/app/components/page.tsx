import type { Metadata } from "next";
import { Gallery } from "@/app/components/_components/gallery";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";
import { PageShell } from "@/shell/page-shell";
import { PageTitle } from "@/shell/page-title";
import site from "@/shell/site.module.css";
import { Dot } from "@/shell/type";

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
      <div className={cn(site.wrap, "py-12")}>
        <PageTitle
          title={
            <>
              See them work
              <Dot />
            </>
          }
        >
          Open a component to see its states and get the code.
        </PageTitle>
        <Gallery />
      </div>
    </PageShell>
  );
}
