import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    env: {
        API_URL: process.env.NEXT_PUBLIC_API_URL,
        WSS_URL: process.env.NEXT_PUBLIC_WSS_URL,
    },
};

export default nextConfig;
