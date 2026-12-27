import type { GenerationInput, Stage } from "./stages";

export type GenerationResult = { kind: "output"; data: unknown } | { kind: "refused" };
export type Generate = (stage: Stage, input: GenerationInput, signal: AbortSignal) => Promise<GenerationResult>;

export const generateStub: Generate = async (stage, input) => {
  switch (stage) {
    case "questions":
      return { kind: "output", data: ["Who can edit the reading list?", "How should books be ordered?"] };
    case "requirements":
      return { kind: "output", data: [{
        text: "Owners can add books to their reading list.", reason: "Build a personal collection.",
      }] };
    case "architecture":
      return { kind: "output", data: {
        stack: [{ technology: "Next.js", reason: "Serve the list and edit form from one application." }],
        modules: [{ name: "Reading list", responsibility: "Show books and save owner edits." }],
        folders: "app/reading-list/",
        flow: ["Owner submits a book.", "Save the book.", "Show the updated list."],
      } };
    case "tasks": {
      const requirements = "requirements" in input ? input.requirements ?? [] : [];
      return { kind: "output", data: requirements.map(({ id }, index) => ({
        key: String(index), title: `Implement requirement ${index + 1}`, requirementIds: [id],
        checks: ["Run the reading-list workflow and verify the accepted behavior."], prerequisiteKeys: [],
      })) };
    }
  }
};
