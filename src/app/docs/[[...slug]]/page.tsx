import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/notebook/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_NAME } from "@/lib/site";
import { source } from "@/lib/source";
import { getMDXComponents } from "@/mdx/mdx";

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

  return (
    <DocsPage toc={toc}>
      <DocsTitle>{title}</DocsTitle>
      <DocsDescription className="mb-0">{description}</DocsDescription>

      <div className="flex items-center gap-2 border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} />
      </div>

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
