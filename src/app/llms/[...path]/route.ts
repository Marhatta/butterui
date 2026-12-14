import { docsLlms } from "@/lib/llms";

export const revalidate = false;
// Only the files built ahead of time exist. Anything else is a 404.
export const dynamicParams = false;

type Context = { params: Promise<{ path: string[] }> };

/**
 * Serves the docs as Markdown for AI tools. next.config.ts points these URLs
 * here: /llms.txt, /llms-full.txt and /docs/<page>.md.
 */
export async function GET(_request: Request, { params }: Context) {
  const { path } = await params;
  return (
    (await docsLlms.serve(`/${path.join("/")}`)) ??
    new Response(null, { status: 404 })
  );
}

export async function generateStaticParams() {
  const files = await docsLlms.files();
  return files.map((file) => ({ path: decodeURI(file).slice(1).split("/") }));
}
