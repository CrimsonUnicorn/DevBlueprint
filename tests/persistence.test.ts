import { afterAll, describe, expect, test, vi } from "vitest";
import { projectStore } from "../src/modules/projects/store";
import { createDatabase } from "../src/server/database";
import { generateProject } from "../src/server/generation";
import { reserveGeneration } from "../src/modules/generation/quota";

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
  test("reserves both quota rows atomically across daily, tester and developer limits", async () => {
    const now = new Date("2026-12-27T23:59:00Z");
    const [subject, other] = [crypto.randomUUID(), crypto.randomUUID()];
    const daily = { scope: `user:${subject}`, period: "2026-12-27" };
    const pilot = { scope: "pilot", period: "initial" };
    await db!.generationUsage.upsert({ where: { scope_period: pilot }, create: { ...pilot, calls: 100 }, update: { calls: 100 } });
    await db!.generationUsage.create({ data: { ...daily, calls: 11 } });
    const requests = await Promise.all(Array.from({ length: 3 }, () => reserveGeneration(db!, subject, false, now)));
    expect(requests.sort()).toEqual(["daily", "daily", "reserved"]);
    expect((await db!.generationUsage.findUniqueOrThrow({ where: { scope_period: pilot } })).calls).toBe(101);
    expect((await db!.generationUsage.findUniqueOrThrow({ where: { scope_period: daily } })).calls).toBe(12);
    expect(await reserveGeneration(db!, subject, false, new Date("2026-12-28T00:01:00Z"))).toBe("reserved");

    await db!.generationUsage.update({ where: { scope_period: pilot }, data: { calls: 139 } });
    const lastTester = await Promise.all([subject, other].map(id => reserveGeneration(db!, id, false, new Date("2026-12-28"))));
    expect(lastTester.sort()).toEqual(["pilot", "reserved"]);
    await db!.generationUsage.update({ where: { scope_period: pilot }, data: { calls: 159 } });
    expect(await reserveGeneration(db!, other, true, now)).toBe("reserved");
    expect(await reserveGeneration(db!, other, true, now)).toBe("pilot");
    await db!.generationUsage.delete({ where: { scope_period: pilot } });
  });

  test("counts failed generation attempts and preserves a newer edit", async () => {
    vi.stubEnv("DEVBLUEPRINT_GENERATION_STUB", "1");
    try {
      const subject = crypto.randomUUID();
      const store = projectStore(db!, subject);
      const row = await store.create("Books", "Reading list");
      const confirmed = (await store.save(row.id, row.revision, { ...row.blueprint, goalConfirmed: true }))!;
      const input = { stage: "questions", revision: confirmed.revision, expectedProvider: "local-stub" };
      const refused = vi.fn(async () => ({ kind: "refused" as const }));
      expect((await generateProject(store, row.id, { ...input, expectedProvider: "wrong" }, refused)).status).toBe(409);
      expect((await generateProject(projectStore(db!, "other"), row.id, input, refused)).status).toBe(404);
      vi.stubEnv("DEVBLUEPRINT_GENERATION_STUB", "");
      expect((await generateProject(store, row.id, input, refused)).status).toBe(503);
      vi.stubEnv("DEVBLUEPRINT_GENERATION_STUB", "1");
      expect(refused).not.toHaveBeenCalled();
      expect((await generateProject(store, row.id, input, refused)).status).toBe(422);
      expect((await generateProject(store, row.id, input, async () => ({
        kind: "output", data: ["Duplicate", "Duplicate"],
      }))).status).toBe(502);
      expect((await generateProject(store, row.id, input, () => new Promise(() => {}), 5)).status).toBe(504);
      expect(await store.read(row.id)).toEqual(confirmed);

      const racing = await generateProject(store, row.id, input, async () => {
        await store.save(row.id, confirmed.revision, { ...confirmed.blueprint, goal: "New goal" });
        return { kind: "output", data: ["Old question?"] };
      });
      expect(racing.status).toBe(409);
      expect((await store.read(row.id))?.blueprint).toMatchObject({ goal: "New goal", questions: [] });
      const attempts = await db!.generationUsage.findFirstOrThrow({ where: { scope: `user:${subject}` } });
      expect(attempts.calls).toBe(4);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  test("selects Gemini and saves its validated draft through the project store", async () => {
    vi.stubEnv("DEVBLUEPRINT_GENERATION_STUB", "");
    vi.stubEnv("DEVBLUEPRINT_GEMINI_ENABLED", "1");
    vi.stubEnv("GEMINI_API_KEY", "fixture-key");
    vi.stubEnv("GEMINI_MODEL", "gemini-3.1-flash-lite");
    const transport = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ totalTokens: 100 }))
      .mockResolvedValueOnce(Response.json({ candidates: [{
        finishReason: "STOP", content: { parts: [{ text: '["Who can edit the list?"]' }] },
      }] }));
    vi.stubGlobal("fetch", transport);
    try {
      const store = projectStore(db!, crypto.randomUUID());
      const project = await store.create("Reading list", "Share books");
      const confirmed = (await store.save(project.id, project.revision, {
        ...project.blueprint, goalConfirmed: true,
      }))!;
      const response = await generateProject(store, project.id, {
        revision: confirmed.revision, stage: "questions", expectedProvider: "gemini:gemini-3.1-flash-lite",
      });
      expect(response.status).toBe(200);
      expect(await response.text()).not.toContain("fixture-key");
      expect(transport).toHaveBeenCalledTimes(2);
      const saved = await store.read(project.id);
      expect(saved?.revision).toBe(confirmed.revision + 1);
      expect(saved?.blueprint.questions[0]).toMatchObject({
        text: "Who can edit the list?", state: "pending",
      });
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });


});
