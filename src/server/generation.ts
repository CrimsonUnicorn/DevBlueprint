import { z } from "zod";
import { generatedBlueprint, generationInput, generationStages } from "../modules/generation/stages";
import { generateStub, type Generate, type GenerationResult } from "../modules/generation/stub";
import type { projectStore } from "../modules/projects/store";
import { failure } from "./http";
import { projectSnapshot } from "./projects";
import { geminiConfig, generationProvider } from "./generation-config";
import { GeminiInputLimit, GeminiInvalidOutput, geminiGenerator } from "../modules/generation/gemini";

const requestSchema = z.strictObject({
  stage: z.enum(generationStages),
  revision: z.int().positive(),
  expectedProvider: z.string().min(1).max(64),
});

const stale = () => failure(409, "STALE_REVISION", "The project changed. Reload and review the saved inputs.");

export async function generateProject(
  store: ReturnType<typeof projectStore>, id: string, body: unknown,
  generate?: Generate, timeoutMs = 30_000,
) {
  const row = z.uuid().safeParse(id).success ? await store.read(id) : null;
  if (!row) return failure(404, "NOT_FOUND", "Project unavailable.");
  const { stage, revision, expectedProvider } = requestSchema.parse(body);
  const provider = generationProvider();
  if (!provider) return failure(503, "PROVIDER_UNAVAILABLE", "Generation is unavailable. You can keep editing manually.");
  if (expectedProvider !== provider.id)
    return failure(409, "STALE_DISCLOSURE", "The generation recipient changed. Reload and confirm the recipient.");
  if (revision !== row.revision) return stale();
  const input = generationInput(row.blueprint, stage);
  if (!input) return failure(422, "REVIEW_REQUIRED", "Check the saved goal, reviews and existing drafts for this stage.");

  const config = provider.id === "local-stub" ? null : geminiConfig();
  if (provider.id !== "local-stub" && !config)
    return failure(503, "PROVIDER_UNAVAILABLE", "Generation is unavailable. You can keep editing manually.");
  const run = generate ?? (config ? geminiGenerator(config.apiKey, config.model) : generateStub);

  const now = new Date();
  const quota = await store.reserveGeneration(now);
  if (quota === "pilot") return failure(429, "PILOT_LIMIT", "The pilot generation limit was reached.");
  if (quota === "daily") {
    const midnight = new Date(now.getTime());
    midnight.setUTCHours(24, 0, 0, 0);
    const response = failure(429, "DAILY_LIMIT", "The daily generation limit was reached.");
    response.headers.set("Retry-After", String(Math.max(1, Math.ceil((midnight.getTime() - Date.now()) / 1000))));
    return response;
  }

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let result: GenerationResult | null;
  try {
    const timeout = new Promise<null>(resolve => {
      timer = setTimeout(() => {
        resolve(null);
        controller.abort();
      }, timeoutMs);
    });
    result = await Promise.race([run(stage, input, controller.signal), timeout]);
  } catch (error) {
    if (error instanceof GeminiInputLimit) return failure(422, "INPUT_LIMIT", "Shorten the saved project inputs before generating.");
    if (error instanceof GeminiInvalidOutput) return failure(502, "INVALID_OUTPUT", "Gemini did not return a complete draft.");
    return failure(503, "PROVIDER_UNAVAILABLE", "Generation failed. Try again or edit manually.");
  } finally {
    clearTimeout(timer);
  }

  if (result === null) return failure(504, "MODEL_TIMEOUT", "Generation timed out. Try again or edit manually.");
  if (result.kind === "refused") return failure(422, "MODEL_REFUSAL", "The provider declined the request.");
  const next = generatedBlueprint(row.blueprint, stage, result.data);
  if (!next) return failure(502, "INVALID_OUTPUT", "Generation returned an invalid draft. Try again or edit manually.");
  const saved = await store.save(id, revision, next);
  return saved ? projectSnapshot(saved) : stale();
}
