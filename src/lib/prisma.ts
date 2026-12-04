import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

const connectionString = process.env.DATABASE_URL;
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const log = process.env.NODE_ENV === "development" ? ["error", "warn"] as const : ["error"] as const;

// Keep public pages importable even when deployment environment variables are
// incomplete. Database operations will fail at query time and can be handled
// by the calling route/page instead of crashing the entire server render.
const createPrismaClient = () => {
  if (connectionString) {
    return new PrismaClient({
      adapter: new PrismaNeon({ connectionString }),
      log: [...log]
    });
  }

  return new PrismaClient({ log: [...log] });
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
