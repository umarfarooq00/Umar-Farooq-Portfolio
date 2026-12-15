import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old URLs → current URLs (named after the menu text), so old links and bookmarks keep working.
  // Note: redirect matching ignores letter case, so a redirect like /Projects → /projects
  // would loop forever — only add redirects where the old and new words are different.
  async redirects() {
    return [
      { source: '/about', destination: '/whos-umar', permanent: true },
      { source: '/skills', destination: '/tech-and-tools', permanent: true },
      { source: '/projects', destination: '/proof-of-work', permanent: true },
      { source: '/projects/:slug', destination: '/proof-of-work/:slug', permanent: true },
      { source: '/contact', destination: '/hire-me', permanent: true },
      { source: '/AboutUs', destination: '/whos-umar', permanent: true },
      { source: '/OurSkills', destination: '/tech-and-tools', permanent: true },
      { source: '/ContactUs', destination: '/hire-me', permanent: true },
    ];
  },
};

export default nextConfig;
