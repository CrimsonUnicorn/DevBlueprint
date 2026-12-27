import type { PrismaClient } from "../../generated/prisma/client";

class QuotaReached extends Error {
  constructor(readonly limit: "daily" | "pilot") {
    super(limit);
  }
}

export async function reserveGeneration(
  db: PrismaClient, subject: string, developer: boolean, now: Date,
): Promise<"reserved" | "daily" | "pilot"> {
  const date = now.toISOString().slice(0, 10);
  try {
    return await db.$transaction(async tx => {
      // All requests reserve the pilot row first, so concurrent attempts use the same lock order.
      const pilot = await tx.$executeRaw`
        INSERT INTO "GenerationUsage" ("scope", "period", "calls") VALUES ('pilot', 'initial', 1)
        ON CONFLICT ("scope", "period") DO UPDATE SET "calls" = "GenerationUsage"."calls" + 1
        WHERE "GenerationUsage"."calls" < ${developer ? 160 : 140}
      `;
      if (!pilot) throw new QuotaReached("pilot");
      const daily = await tx.$executeRaw`
        INSERT INTO "GenerationUsage" ("scope", "period", "calls") VALUES (${`user:${subject}`}, ${date}, 1)
        ON CONFLICT ("scope", "period") DO UPDATE SET "calls" = "GenerationUsage"."calls" + 1
        WHERE "GenerationUsage"."calls" < 12
      `;
      if (!daily) throw new QuotaReached("daily");
      return "reserved" as const;
    });
  } catch (error) {
    if (error instanceof QuotaReached) return error.limit;
    throw error;
  }
}
