/** @type {import('next').NextConfig} */

// The backend lives on another domain (Render). Browsers block its auth cookies
// as third-party cookies, so the browser calls /api/* on this same origin and
// Next.js forwards those requests to the backend. Cookies then stay first-party.
const API_TARGET = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000").replace(/\/+$/, "");

const nextConfig = {
  outputFileTracingRoot: import.meta.dirname,
  turbopack: {
    root: import.meta.dirname,
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_TARGET}/api/:path*` }];
  },
};

export default nextConfig;
