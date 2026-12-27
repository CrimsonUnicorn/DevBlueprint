import type { PrismaClient, Project } from "../../generated/prisma/client";
import { blueprintSchema, newBlueprint, receiptsSchema } from "../blueprint/schema";

import { reserveGeneration } from "../generation/quota";

function decode(project: Project) {
  return {
    ...project,
    blueprint: blueprintSchema.parse(project.blueprint),
    receipts: receiptsSchema.parse(project.receipts),
  };
}

type SavedProject = ReturnType<typeof decode>;
type ReceiptUpdate<T> = { result: T; receipts?: SavedProject["receipts"] };

// Bind to the authenticated subject before exposing project operations.
export function projectStore(db: PrismaClient, ownerId: string) {
  if (!ownerId.trim()) throw new Error("Owner required");

  return {
    reserveGeneration(now: Date) {
      return reserveGeneration(db, ownerId, ownerId === process.env.DEVBLUEPRINT_DEVELOPER_SUBJECT, now);
    },

    list() {
      return db.project.findMany({
        where: { ownerId },
        select: { id: true, name: true, revision: true, updatedAt: true },
        orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      });
    },

    async create(name: string, idea: string) {
      if (!name.trim()) throw new Error("Project name required");
      return decode(await db.project.create({
        data: { ownerId, name: name.trim(), blueprint: newBlueprint(idea) },
      }));
    },

    async read(id: string) {
      const row = await db.project.findUnique({ where: { id, ownerId } });
      return row && decode(row);
    },

    async updateReceipts<T>(id: string, update: (project: SavedProject) => ReceiptUpdate<T>) {
      return db.$transaction(async tx => {
        // Serialize receipt updates and blueprint writes on the same project row.
        const locked = await tx.$queryRaw<{ id: string }[]>`
          SELECT "id" FROM "Project"
          WHERE "id" = ${id}::uuid AND "ownerId" = ${ownerId}
          FOR UPDATE
        `;
        if (!locked.length) return null;
        const project = await tx.project.findUniqueOrThrow({ where: { id, ownerId } });
        const { result, receipts } = update(decode(project));
        if (receipts) {
          await tx.project.update({
            where: { id, ownerId },
            data: { receipts: receiptsSchema.parse(receipts), updatedAt: project.updatedAt },
          });
        }
        return result;
      });
    },

    // Only call with a snapshot produced by server-side workflow rules.
    async save(id: string, revision: number, snapshot: unknown, name?: string) {
      const blueprint = blueprintSchema.parse(snapshot);
      return db.$transaction(async tx => {
        const where = { id, ownerId, revision };
        const current = await tx.project.findUnique({ where });
        if (!current) return null;
        // Never replace a newer schema with a v1 snapshot.
        decode(current);
        const result = await tx.project.updateManyAndReturn({
          where,
          data: { name, blueprint, revision: { increment: 1 } },
        });
        return result.length ? decode(result[0]) : null;
      });
    },
  };
}
