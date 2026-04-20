import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

/**
 * Prisma client singleton.
 *
 * In development with hot-reload (e.g., ts-node-dev/nodemon), creating multiple
 * PrismaClient instances can exhaust DB connections. We cache the instance on
 * globalThis to ensure only one client is used.
 */
export const prisma: PrismaClient = globalThis.__prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.__prisma = prisma;
}
