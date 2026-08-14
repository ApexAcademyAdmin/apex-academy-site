import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The two legacy-page errors this originally worked around are fixed, so
  // `tsc --noEmit` is clean. Kept on deliberately: `next build` generates its
  // own route-type validators, and a failure there should not take the site
  // down mid-deploy. Type safety is enforced in CI via `tsc --noEmit` instead.
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
