import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
} from "fumadocs-ui/layouts/notebook/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_NAME } from "@/lib/site";
import { source } from "@/lib/source";
import { getMDXComponents } from "@/mdx/mdx";
import { GITHUB_URL } from "@/shell/links-data";
import { GitHubLink } from "../_open-menu/github-link";
import { OpenMenu } from "../_open-menu/open-menu";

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
  const { title, description, useWhen, avoidWhen } = page.data;
  // The same page as Markdown, for AI tools. See src/lib/llms.ts.
  const markdownUrl = `${page.url}.md`;
  // A component page opens its folder, with the code. A guide opens its own file.
  const isComponent = page.url.startsWith("/docs/components/");
  const githubUrl = isComponent
    ? `${GITHUB_URL}/tree/main/components/${page.slugs[1]}`
    : `${GITHUB_URL}/blob/main/docs/${page.path}`;

  // Component pages are long, so "On this page" lists only their main parts.
  const contents = isComponent ? toc.filter((item) => item.depth <= 2) : toc;

  return (
    <DocsPage
      toc={contents}
      breadcrumb={{
        enabled: isComponent,
        includePage: true,
        includeSeparator: true,
      }}
      tableOfContent={{ style: "clerk" }}
      tableOfContentPopover={{ style: "clerk" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DocsTitle>{title}</DocsTitle>
        <div className="flex items-center gap-2">
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <GitHubLink href={githubUrl} />
          <OpenMenu markdownUrl={markdownUrl} />
        </div>
      </div>
      <DocsDescription className="mb-0">{description}</DocsDescription>

      {(useWhen || avoidWhen) && (
        <dl className="grid gap-3 rounded-lg border bg-fd-card p-4 text-sm sm:grid-cols-2">
          {useWhen && (
            <div>
              <dt className="font-medium">Use it when</dt>
              <dd className="mt-1 text-fd-muted-foreground">{useWhen}</dd>
            </div>
          )}
          {avoidWhen && (
            <div>
              <dt className="font-medium">Avoid it when</dt>
              <dd className="mt-1 text-fd-muted-foreground">{avoidWhen}</dd>
            </div>
          )}
        </dl>
      )}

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
