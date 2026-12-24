import { afterAll, describe, expect, test } from "vitest";
import { projectStore } from "../src/modules/projects/store";
import { createDatabase } from "../src/server/database";

const url = process.env.DEVBLUEPRINT_TEST_DB;

describe.runIf(url)("disposable PostgreSQL", () => {
  const db = url ? createDatabase(url) : null;
  afterAll(async () => { await db?.$disconnect(); });

  test("round-trips drafts, receipts and statuses without stale or foreign writes", async () => {
    const store = projectStore(db!, "owner");
    const initial = await store.create("Books", "Reading list");
    const receipt = { digest: "a".repeat(64), sourceRevision: 1, exportedAt: new Date().toISOString() };
    await db!.project.update({ where: { id: initial.id }, data: { receipts: { ZIP: receipt } } });
    const requirementId = crypto.randomUUID();
    const fixture = {
      ...initial.blueprint,
      questions: [{ id: crypto.randomUUID(), text: "Who?", state: "answered", answer: "Owner" }],
      requirements: [{ id: requirementId, approved: { text: "Read books", reason: null }, draft: null }],
      architecture: { approved: null, draft: {
        stack: [{ technology: "TypeScript", reason: "Type checks" }],
        modules: [{ name: "List", responsibility: "Display books" }],
        folders: "src/", flow: ["Load", "Display"],
      } },
      tasks: [{ id: crypto.randomUUID(), draft: null, status: "done", approved: {
        title: "List books", requirementIds: [requirementId], checks: ["List visible"], prerequisiteIds: [],
      } }],
    };
    expect(initial.revision).toBe(1);
    expect(await projectStore(db!, "other").save(initial.id, 1, fixture)).toBeNull();
    const saved = await store.save(initial.id, 1, fixture);
    expect(saved?.revision).toBe(2);
    expect(saved?.receipts.ZIP).toEqual(receipt);
    expect(saved?.blueprint).toEqual(fixture);
    expect(await store.save(initial.id, 1, initial.blueprint)).toBeNull();
    expect(await store.read(initial.id)).toEqual(saved);
  });

  test("rejects unknown versions on input and in storage without data loss", async () => {
    const store = projectStore(db!, "owner");
    const original = await store.create("Test", "Plan");
    const future = { ...original.blueprint, schemaVersion: 2, additional: "preserve" };
    await expect(store.save(original.id, 1, future)).rejects.toThrow(/schemaVersion/);
    expect(await store.read(original.id)).toEqual(original);
    const where = { id: original.id };
    const row = await db!.project.update({ where, data: { blueprint: future } });
    await expect(store.read(original.id)).rejects.toThrow(/schemaVersion/);
    await expect(store.save(original.id, 1, original.blueprint)).rejects.toThrow(/schemaVersion/);
    expect(await db!.project.findUnique({ where })).toEqual(row);
  });

  test("usage is unique per scope and period and cannot go negative", async () => {
    const data = { scope: "pilot", period: "test" };
    expect((await db!.generationUsage.create({ data })).calls).toBe(0);
    await expect(db!.generationUsage.create({ data })).rejects.toMatchObject({ code: "P2002" });
    await expect(db!.generationUsage.create({
      data: { ...data, period: "invalid", calls: -1 },
    })).rejects.toThrow(/calls_nonnegative/);
  });
});
