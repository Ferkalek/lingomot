import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
};

// Serwist (ADR-006): service worker збирається route handler'ом `app/serwist/[path]/route.ts`
export default withSerwist(nextConfig);