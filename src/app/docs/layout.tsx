import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import type { ReactNode } from "react";
import { Logo } from "@/landing/logo";
import { source } from "@/lib/source";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      nav={{ title: <Logo animated /> }}
      githubUrl="https://github.com/Marhatta/butterui"
    >
      {children}
    </DocsLayout>
  );
}
