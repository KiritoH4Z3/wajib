/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // The sample compliance documents are inline SVGs served from /public.
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
