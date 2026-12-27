import { afterEach, expect, it, vi } from "vitest";
import { GeminiInputLimit, GeminiInvalidOutput, geminiGenerator } from "../src/modules/generation/gemini";
import { outputSchemas } from "../src/modules/generation/stages";
import { generateStub } from "../src/modules/generation/stub";
import { generationProvider } from "../src/server/generation-config";

const input = { requirements: [{
  id: "1da17975-b098-4b8c-b1dc-2d9cbb80247c", text: "Store an item", reason: null,
}] };
const model = "gemini-3.1-flash-lite";
const signal = new AbortController().signal;

afterEach(() => vi.unstubAllEnvs());

it.each(["questions", "requirements", "architecture", "tasks"] as const)(
  "requests structured %s drafts and parses the result", async stage => {
    const fixture = await generateStub(stage, input, signal);
    if (fixture.kind !== "output") throw new Error("Expected fixture");
    const request = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ totalTokens: 400 }))
      .mockResolvedValueOnce(Response.json({
        candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(fixture.data) }] } }],
      }));
    const result = await geminiGenerator("fake-key", model, request)(stage, input, signal);
    expect(result).toEqual(fixture);
    expect(outputSchemas[stage].safeParse(fixture.data).success).toBe(true);
    const [[countUrl, countOptions], [generateUrl, generateOptions]] = request.mock.calls;
    expect(countUrl).toMatch(/:countTokens$/);
    expect(generateUrl).toMatch(/:generateContent$/);
    expect(generateUrl).not.toContain("fake-key");
    expect(generateOptions).toMatchObject({ signal, headers: { "x-goog-api-key": "fake-key" } });
    const body = JSON.parse(String(generateOptions?.body));
    expect(JSON.parse(String(countOptions?.body)).generateContentRequest).toEqual({ model: `models/${model}`, ...body });
    expect(body.generationConfig).toMatchObject({ responseMimeType: "application/json", maxOutputTokens: 4000 });
    expect(JSON.parse(body.contents[0].parts[0].text)).toEqual(input);
  },
);

it("stops on excess input, blocked responses and incomplete output", async () => {
  const request = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ totalTokens: 8001 }))
    .mockResolvedValueOnce(Response.json({ totalTokens: 300 }))
    .mockResolvedValueOnce(Response.json({ promptFeedback: { blockReason: "SAFETY" } }))
    .mockResolvedValueOnce(Response.json({ totalTokens: 300 }))
    .mockResolvedValueOnce(Response.json({ candidates: [{ finishReason: "MAX_TOKENS" }] }));
  const run = geminiGenerator("fake-key", model, request);
  await expect(run("questions", input, signal)).rejects.toBeInstanceOf(GeminiInputLimit);
  expect(request).toHaveBeenCalledTimes(1);
  await expect(run("questions", input, signal)).resolves.toEqual({ kind: "refused" });
  await expect(run("questions", input, signal)).rejects.toBeInstanceOf(GeminiInvalidOutput);
});

it("requires opt-in and a key without exposing it in provider metadata", () => {
  vi.stubEnv("DEVBLUEPRINT_GENERATION_STUB", "");
  vi.stubEnv("DEVBLUEPRINT_GEMINI_ENABLED", "0");
  vi.stubEnv("GEMINI_API_KEY", "fake-key");
  vi.stubEnv("GEMINI_MODEL", model);
  expect(generationProvider()).toBeNull();
  vi.stubEnv("DEVBLUEPRINT_GEMINI_ENABLED", "1");
  expect(generationProvider()).toEqual({ id: `gemini:${model}`, label: `Google Gemini (${model})` });
  vi.stubEnv("GEMINI_API_KEY", "");
  expect(generationProvider()).toBeNull();
});
