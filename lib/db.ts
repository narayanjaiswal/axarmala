import { PrismaClient } from '@prisma/client';
import { getConnectionString } from '@netlify/database';
const globalDb = globalThis as unknown as { prisma?: PrismaClient };

// Resolve the deploy's managed database only when a request first needs it.
// Builds can import server modules without database credentials.
function getClient() {
  return globalDb.prisma ??= new PrismaClient({
    datasourceUrl: process.env.DATABASE_URL || getConnectionString(),
  });
}

export const db = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getClient();
    const value = Reflect.get(client, property);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});
