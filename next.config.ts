import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // next dev が AGENTS.md を書き換えないようにする
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
