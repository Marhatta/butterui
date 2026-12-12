import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // Stops `next dev` from writing its own instructions into AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
