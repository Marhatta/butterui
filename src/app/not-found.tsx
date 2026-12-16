import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import { PillLink } from "@/shell/links";
import { COMPONENTS_URL } from "@/shell/links-data";
import { PageShell } from "@/shell/page-shell";
import site from "@/shell/site.module.css";
import { Dot } from "@/shell/type";

export const metadata: Metadata = { title: "Page not found" };

/** The 404 page, on a still piece of the home page's butter. */
export default function NotFound() {
  return (
    <PageShell>
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
        {/* Golden in both themes, so what is on it takes the light colors. */}
        <div
          className={cn(
            "light flex w-full max-w-3xl flex-col items-center rounded-[28px] bg-[url(/butter/panel.jpg)] bg-center bg-cover px-6 py-20 text-center",
            site.gold,
          )}
        >
          <h1 className="font-heading text-title">
            Page not found
            <Dot />
          </h1>
          <p className="mt-3 max-w-lg text-(--cocoa) leading-relaxed">
            The address may be wrong, or the page has moved.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            <PillLink href="/">Go home</PillLink>
            <PillLink href={COMPONENTS_URL} variant="line">
              See the components
            </PillLink>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
