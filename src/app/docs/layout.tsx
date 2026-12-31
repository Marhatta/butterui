import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import type { ReactNode } from "react";
import { TrackCopies } from "@/app/docs/_components/track-copies";
import { source } from "@/lib/source";
import { CHANGELOG_URL, COMPONENTS_URL, GITHUB_URL } from "@/lib/urls";
import { DocsHeader } from "@/shell/docs-header";

// The links in the docs' phone menu. The gallery is "Gallery" here, because the
// sidebar right below already has a "Components" group.
const links = [
  { text: "Gallery", url: COMPONENTS_URL },
  { text: "Changelog", url: CHANGELOG_URL },
  { text: "GitHub", url: GITHUB_URL },
];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      nav={{ mode: "top" }}
      // The shared top bar has no button to bring a closed sidebar back.
      sidebar={{ collapsible: false }}
      slots={{ header: DocsHeader }}
      links={links}
    >
      <TrackCopies />
      {children}
    </DocsLayout>
  );
}
