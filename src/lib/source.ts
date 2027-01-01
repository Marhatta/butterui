import { loader } from "fumadocs-core/source";
import { lucideIconsPlugin } from "fumadocs-core/source/plugins/lucide-icons";
import { statusBadgesPlugin } from "fumadocs-core/source/plugins/status-badges";
import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { applyMdxPreset } from "fumadocs-mdx/config";
import { defineDocs } from "fumadocs-mdx/macro";
import { z } from "zod";

const schema = pageSchema.extend({
  status: z.literal("new").optional(),
  // Components to show at the end of the page, by folder name.
  related: z.array(z.string()).optional(),
});

// Remembers the package manager someone picks, across code blocks and pages.
const mdxOptions = applyMdxPreset({
  remarkNpmOptions: { persist: { id: "package-manager" } },
});

const guides = defineDocs({
  dir: "docs",
  docs: {
    schema,
    // Also make a Markdown copy of each page, for AI tools (see llms.ts).
    postprocess: { includeProcessedMarkdown: true },
    mdxOptions,
  },
  meta: { schema: metaSchema },
});

const components = defineDocs({
  dir: "components",
  docs: {
    schema,
    files: ["*/docs.mdx"],
    // Also make a Markdown copy of each page, for AI tools (see llms.ts).
    postprocess: { includeProcessedMarkdown: true },
    mdxOptions,
  },
  meta: { schema: metaSchema, files: [] },
});

/**
 * All docs pages. Guides come from docs/, and each component's page from
 * components/<name>/docs.mdx. A component page's URL is /docs/components/<name>.
 */
export const source = loader({
  baseUrl: "/docs",
  plugins: [
    // Draws the `icon` named at the top of a page beside it in the sidebar.
    lucideIconsPlugin(),
    // Adds a tag to pages with `status: new`, styled in globals.css.
    statusBadgesPlugin(),
  ],
  slugs: (file, next) => {
    const match = /^([\w-]+)\/docs\.mdx$/.exec(file.path);
    return match?.[1] ? ["components", match[1]] : next();
  },
  pageTree: {
    transformers: [
      {
        // Each component folder holds one page. Show the page, not a folder.
        root(root) {
          root.children = root.children.map((node) =>
            node.type === "folder" && !node.index && node.children.length === 1
              ? (node.children[0] ?? node)
              : node,
          );
          return root;
        },
      },
    ],
  },
  source: {
    guides: guides.toFumadocsSource(),
    components: components.toFumadocsSource(),
  },
});
