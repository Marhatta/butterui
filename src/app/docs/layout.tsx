import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import type { ReactNode } from "react";
import { source } from "@/lib/source";

/** The wordmark. One file per theme, and CSS shows the one that matches. */
function Logo() {
  return (
    <>
      {/* biome-ignore lint/performance/noImgElement: a small static SVG, nothing to optimise. */}
      <img
        src="/logo/butterui-wordmark-light.svg"
        alt="ButterUI"
        width={76}
        className="dark:hidden"
      />
      {/* biome-ignore lint/performance/noImgElement: a small static SVG, nothing to optimise. */}
      <img
        src="/logo/butterui-wordmark-dark.svg"
        alt="ButterUI"
        width={76}
        className="hidden dark:block"
      />
    </>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      nav={{ title: <Logo /> }}
      githubUrl="https://github.com/Marhatta/butterui"
    >
      {children}
    </DocsLayout>
  );
}
