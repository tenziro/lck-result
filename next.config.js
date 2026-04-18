/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'static.lolesports.com' },
      { protocol: 'https', hostname: 'am-a.akamaihd.net' },
      { protocol: 'https', hostname: 'ddragon.leagueoflegends.com' },
    ],
  },
};

module.exports = nextConfig;
