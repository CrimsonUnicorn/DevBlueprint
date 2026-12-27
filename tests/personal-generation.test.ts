import { createHmac, randomUUID } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { readPersonalPermit } from "../src/server/personal-generation";

const secret = "fixture-secret-for-local-tests-only";
afterEach(() => vi.unstubAllEnvs());

function permit(expires: number) {
  const payload = Buffer.from(JSON.stringify({
    owner: "owner", project: randomUUID(), revision: 1, stage: "questions",
    connection: randomUUID(), provider: "gemini", model: "gemini-3.1-flash-lite",
    expires, nonce: randomUUID(), digest: "example",
  })).toString("base64url");
  return payload + "." + createHmac("sha256", secret).update(payload).digest("hex");
}

it("rejects permits when disabled, expired or modified", () => {
  vi.stubEnv("DEVBLUEPRINT_PERSONAL_SIGNING_SECRET", secret);
  const valid = permit(Date.now() + 60_000);
  vi.stubEnv("DEVBLUEPRINT_PERSONAL_AI", "0");
  expect(readPersonalPermit(valid)).toBeNull();
  vi.stubEnv("DEVBLUEPRINT_PERSONAL_AI", "1");
  expect(readPersonalPermit(valid)).toMatchObject({ owner: "owner", revision: 1, stage: "questions" });
  expect(readPersonalPermit(permit(Date.now() - 1))).toBeNull();
  expect(readPersonalPermit(valid.replace(/.$/, digit => digit === "a" ? "b" : "a"))).toBeNull();
});

it("saves only for the permit owner and current revision", async () => {
  vi.stubEnv("DEVBLUEPRINT_PERSONAL_SIGNING_SECRET", secret);
  vi.stubEnv("DEVBLUEPRINT_PERSONAL_AI", "1");
  const { personalGeneration } = await import("../src/server/personal-generation");
  const id = randomUUID();
  const { newBlueprint } = await import("../src/modules/blueprint/schema");
  let saved = { id, name: "Example", revision: 1, updatedAt: new Date(), createdAt: new Date(), ownerId: "owner", receipts: {}, blueprint: {
    ...newBlueprint("Make a reading list"), goalConfirmed: true,
  } };
  const store = {
    read: async () => saved,
    save: async (_id: string, revision: number, blueprint: typeof saved.blueprint) => {
      if (revision !== saved.revision) return null;
      saved = { ...saved, blueprint, revision: revision + 1 };
      return saved;
    },
  };
  const prepared = await personalGeneration(store, "owner", id, {
    action: "prepare", revision: 1, stage: "questions", provider: "gemini",
    model: "gemini-3.1-flash-lite", connection: randomUUID(),
  });
  const { permit } = await prepared.json();
  const complete = { action: "complete", permit, output: ["Who can edit?"] };
  expect((await personalGeneration(store, "another-owner", id, complete)).status).toBe(403);
  expect((await personalGeneration(store, "owner", id, complete)).status).toBe(200);
  expect(saved.blueprint.questions[0].text).toBe("Who can edit?");
  expect((await personalGeneration(store, "owner", id, complete)).status).toBe(409);
});
