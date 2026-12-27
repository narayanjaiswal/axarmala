import type { NextConfig } from 'next';
const nextConfig: NextConfig = { serverExternalPackages: ['@prisma/client', 'bcryptjs', '@napi-rs/canvas'] };
export default nextConfig;
