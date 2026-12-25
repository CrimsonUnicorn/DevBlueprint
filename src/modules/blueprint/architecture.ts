import { z } from "zod";
import { architecture, approvedArchitecture, type Blueprint } from "./schema";

const revision = z.int().positive();
const kind = z.literal("architecture");

export const architectureChange = z.discriminatedUnion("action", [
  z.strictObject({ revision, action: z.literal("sampleArchitecture"), payload: z.strictObject({}) }),
  z.strictObject({
    revision, action: z.literal("draft"),
    payload: z.strictObject({ kind, id: z.null(), value: architecture }),
  }),
  z.strictObject({
    revision, action: z.literal("discard"), payload: z.strictObject({ kind, id: z.null() }),
  }),
  z.strictObject({
    revision, action: z.literal("approveArchitecture"),
    payload: z.strictObject({ useDraft: z.boolean() }),
  }),
]);

export type ArchitectureChange = z.infer<typeof architectureChange>;
export type Architecture = z.infer<typeof architecture>;

const sample: Architecture = {
  stack: [{ technology: "Next.js", reason: "Serve the reading list and its edit form from one app." }],
  modules: [
    { name: "Reading list", responsibility: "Show the saved list and handle owner edits." },
    { name: "List storage", responsibility: "Store lists and enforce ownership on changes." },
  ],
  folders: "app/reading-list/\nmodules/reading-list/\nserver/storage/",
  flow: ["Owner submits an edit.", "Server checks ownership and saves the list.", "Page shows the updated list."],
};

export function applyArchitectureChange(current: Blueprint, change: ArchitectureChange): Blueprint | null {
  if (!current.goalConfirmed || !current.requirements.some(item => item.approved)) return null;
  const { approved, draft } = current.architecture;
  switch (change.action) {
    case "sampleArchitecture":
      if (draft || approved) return null;
      return { ...current, architecture: { approved, draft: sample } };
    case "draft":
      return { ...current, architecture: { approved, draft: change.payload.value } };
    case "discard":
      return draft ? { ...current, architecture: { approved, draft: null } } : null;
    case "approveArchitecture": {
      const result = approvedArchitecture.safeParse(change.payload.useDraft ? draft : approved);
      if (!result.success) return null;
      const changed = JSON.stringify(result.data) !== JSON.stringify(approved);
      return {
        ...current,
        architecture: { approved: result.data, draft: change.payload.useDraft ? null : draft },
        review: { architectureRequired: false, tasksRequired: current.review.tasksRequired || changed },
      };
    }
  }
}
