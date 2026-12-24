import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

export function createDatabase(connectionString: string) {
  if (!connectionString.trim()) throw new Error("Database URL is required");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 3 }) });
}

const runtime = globalThis as typeof globalThis & { projectDb?: PrismaClient };

export function database() {
  return runtime.projectDb ??= createDatabase(process.env.DATABASE_URL ?? "");
}
