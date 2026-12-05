/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ibb.co.com',
        pathname: '/**', // ✅ pathname যোগ করা হয়েছে
      },
      {
        protocol: 'https',
        hostname: '**',
        pathname: '/**', // ✅ pathname যোগ করা হয়েছে
      },
    ],
  },
};

module.exports = nextConfig; // ✅ CommonJS ফরম্যাট