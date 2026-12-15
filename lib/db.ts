import { PrismaClient } from '@prisma/client';
import { getConnectionString } from '@netlify/database';
const globalDb = globalThis as unknown as { prisma?: PrismaClient };
export const db = globalDb.prisma ?? new PrismaClient({
  datasourceUrl: process.env.NETLIFY_DB_URL
    ? getConnectionString()
    : process.env.DATABASE_URL,
});
if (process.env.NODE_ENV !== 'production') globalDb.prisma = db;
