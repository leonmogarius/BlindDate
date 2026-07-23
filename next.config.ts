import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produce a self-contained .next/standalone build for Docker / bare-metal deploys.
  output: "standalone",
  // pdfkit reads bundled font metrics (data/*.afm) relative to its own
  // __dirname at runtime. Bundling it breaks those file reads, so load it
  // as an external server package instead.
  serverExternalPackages: ["pdfkit"],
};

export default nextConfig;
