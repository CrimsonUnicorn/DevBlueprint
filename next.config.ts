import type { NextConfig } from "next";

const config: NextConfig = {
  // Read tsconfig via the TypeScript 6 API when worker stdout is restricted.
  experimental: { useTypeScriptCli: false },
};

export default config;
