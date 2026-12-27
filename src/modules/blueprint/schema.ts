import { z } from "zod";

const text = z.string().trim().min(1);
const id = z.uuid();
const question = z.strictObject({
  id, text,
  state: z.enum(["pending", "answered", "deferred"]),
  answer: text.nullable(),
}).refine(q => (q.state === "answered") === (q.answer !== null), {
  message: "Only answered questions must have answers",
});

export const behavior = z.strictObject({ text, reason: text.nullable() });
export const architecture = z.strictObject({
  stack: z.array(z.strictObject({ technology: text, reason: text })),
  modules: z.array(z.strictObject({ name: text, responsibility: text })),
  folders: text,
  flow: z.array(text),
});
export const work = z.strictObject({
  title: z.string().trim(),
  requirementIds: z.array(id),
  checks: z.array(text),
  prerequisiteIds: z.array(id),
});

export const approvedArchitecture = architecture.refine(
  a => a.stack.length > 0 && a.modules.length > 0 && a.flow.length > 0,
  "Approved architecture requires a stack, modules and data flow",
);
export const approvedWork = work.extend({ title: text }).refine(
  task => task.requirementIds.length > 0 && task.checks.length > 0,
  "Approved work requires a linked requirement and a check",
);

export const blueprintSchema = z.strictObject({
  schemaVersion: z.literal(1),
  idea: text,
  goal: text,
  goalConfirmed: z.boolean(),
  questions: z.array(question).max(5),
  requirements: z.array(z.strictObject({
    id, approved: behavior.nullable(), draft: behavior.nullable(),
  })).max(25),
  architecture: z.strictObject({
    approved: approvedArchitecture.nullable(), draft: architecture.nullable(),
  }),
  tasks: z.array(z.strictObject({
    id, approved: approvedWork.nullable(), draft: work.nullable(),
    status: z.enum(["todo", "in_progress", "done"]),
  })).max(50),
  review: z.strictObject({
    architectureRequired: z.boolean(),
    tasksRequired: z.boolean(),
  }),
}).refine(value => new TextEncoder().encode(JSON.stringify(value)).length <= 256 * 1024,
  "Blueprint exceeds 256 KiB");

export type Blueprint = z.infer<typeof blueprintSchema>;

export function newBlueprint(idea: string): Blueprint {
  return blueprintSchema.parse({
    schemaVersion: 1, idea, goal: idea, goalConfirmed: false,
    questions: [], requirements: [], tasks: [],
    architecture: { approved: null, draft: null },
    review: { architectureRequired: true, tasksRequired: true },
  });
}

export const receiptsSchema = z.partialRecord(
  z.enum(["AGENTS.md", "PRD.md", "ARCHITECTURE.md", "PLAN.md",
    "TASKS.md", "PROGRESS.md", "DECISIONS.md", "ZIP"]),
  z.strictObject({
    digest: z.string().regex(/^[0-9a-f]{64}$/),
    sourceRevision: z.int().positive(),
    exportedAt: z.iso.datetime(),
  }),
);
