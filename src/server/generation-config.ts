export function geminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
  return process.env.DEVBLUEPRINT_GEMINI_ENABLED === "1" && apiKey && /^gemini-[a-z0-9.-]+$/.test(model)
    ? { apiKey, model }
    : null;
}

export function generationProvider() {
  if (process.env.DEVBLUEPRINT_GENERATION_STUB === "1")
    return { id: "local-stub", label: "Local reading-list stub" };
  const config = geminiConfig();
  return config ? { id: `gemini:${config.model}`, label: `Google Gemini (${config.model})` } : null;
}

export function personalAIEnabled() {
  return process.env.DEVBLUEPRINT_PERSONAL_AI === "1"
    && (process.env.DEVBLUEPRINT_PERSONAL_SIGNING_SECRET?.length ?? 0) >= 32;
}
