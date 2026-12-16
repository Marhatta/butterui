import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

const config: NextConfig = {
  reactStrictMode: true,
  // Files named page.dev.tsx, such as /lab, are pages only in development.
  pageExtensions: [...(dev ? ["dev.tsx"] : []), "tsx", "ts", "jsx", "js"],
  // Stops `next dev` from writing its own instructions into AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The docs as Markdown for AI tools, served by src/app/llms. See src/lib/llms.ts.
  async rewrites() {
    return [
      { source: "/llms.txt", destination: "/llms/llms.txt" },
      { source: "/llms-full.txt", destination: "/llms/llms-full.txt" },
      { source: "/docs.md", destination: "/llms/docs.md" },
      { source: "/docs/:path*.md", destination: "/llms/docs/:path*.md" },
    ];
  },
};

// Turns the .mdx files in docs/ and components/ into pages.
const withMDX = createMDX();

export default withMDX(config);
