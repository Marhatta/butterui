import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/notebook/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HelpLinks } from "@/app/docs/_components/help-links";
import { SITE_NAME } from "@/lib/site";
import { source } from "@/lib/source";
import { GITHUB_URL } from "@/lib/urls";
import { getMDXComponents } from "@/mdx/mdx";
import { CopyPage } from "../_open-menu/copy-page";
import { GitHubLink } from "../_open-menu/github-link";

type Props = { params: Promise<{ slug?: string[] }> };

/** Each docs page gets its own title, description and address from its front matter. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = source.getPage((await params).slug);
  if (!page) notFound();
  const { title, description } = page.data;
  return {
    title,
    description,
    alternates: { canonical: page.url },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      title,
      description,
      url: page.url,
      images: "/opengraph-image",
    },
  };
}

export default async function Page({ params }: Props) {
  const page = source.getPage((await params).slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const { title, description } = page.data;
  // The same page as Markdown, for AI tools. See src/lib/llms.ts.
  const markdownUrl = `${page.url}.md`;
  // A component page opens its folder, with the code. A guide opens its own file.
  const isComponent = page.url.startsWith("/docs/components/");
  const file = `${isComponent ? "components" : "docs"}/${page.path}`;
  const githubUrl = isComponent
    ? `${GITHUB_URL}/tree/main/components/${page.slugs[1]}`
    : `${GITHUB_URL}/blob/main/${file}`;
  const helpLinks = <HelpLinks title={title} file={file} />;

  // Component pages are long, so "On this page" lists only their main parts.
  const contents = isComponent ? toc.filter((item) => item.depth <= 2) : toc;

  return (
    <DocsPage
      toc={contents}
      breadcrumb={{ enabled: false }}
      tableOfContent={{ style: "clerk", footer: helpLinks }}
      tableOfContentPopover={{ style: "clerk", footer: helpLinks }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DocsTitle>{title}</DocsTitle>
        <div className="flex items-center gap-2">
          <CopyPage markdownUrl={markdownUrl} />
          <GitHubLink href={githubUrl} />
        </div>
      </div>
      <DocsDescription className="mb-0">{description}</DocsDescription>

      <DocsBody>
        <MDX
          components={getMDXComponents({ a: createRelativeLink(source, page) })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export function generateStaticParams() {
  return source.generateParams();
}
