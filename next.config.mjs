/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ibb.co', // ✅ সঠিক ডোমেইন
        pathname: '/**',
      },
      // আপনি যদি চান তবে i.ibb.co.com-ও যোগ করতে পারেন, তবে সঠিক লিঙ্ক i.ibb.co
    ],
  },
};

export default nextConfig;