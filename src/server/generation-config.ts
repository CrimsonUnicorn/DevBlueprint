export function generationProvider() {
  return process.env.DEVBLUEPRINT_GENERATION_STUB === "1"
    ? { id: "local-stub", label: "Local reading-list stub" }
    : null;
}
