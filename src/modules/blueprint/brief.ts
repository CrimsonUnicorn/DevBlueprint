import { z } from "zod";
import type { Blueprint } from "./schema";

const text = z.string().trim().min(1);
export const newProject = z.strictObject({ name: text, idea: text });
const revision = z.int().positive();

export const changeSchema = z.discriminatedUnion("action", [
  z.strictObject({
    revision, action: z.literal("brief"),
    payload: newProject.partial().extend({
      goal: text.optional(), confirmGoal: z.literal(true).optional(),
    }).refine(p => Object.keys(p).length > 0 && (!p.goal || p.confirmGoal)),
  }),
  z.strictObject({ revision, action: z.literal("sampleQuestions"), payload: z.strictObject({}) }),
  z.strictObject({
    revision, action: z.literal("answer"),
    payload: z.strictObject({
      id: z.uuid(), state: z.enum(["answered", "deferred"]), answer: text.nullable(),
    }).refine(p => (p.state === "answered") === (p.answer !== null)),
  }),
]);

export type Change = z.infer<typeof changeSchema>;

export function applyChange(current: Blueprint, change: Change): Blueprint | null {
  if (change.action === "brief") {
    const { goal = current.goal, idea = current.idea, confirmGoal } = change.payload;
    return {
      ...current, goal, idea, goalConfirmed: confirmGoal ?? current.goalConfirmed,
      review: goal === current.goal ? current.review : {
        architectureRequired: true, tasksRequired: true,
      },
    };
  }
  if (change.action === "sampleQuestions") {
    if (!current.goalConfirmed || current.questions.length) return null;
    return { ...current, questions: [
      "Who will use the project, and what should each person be able to do?",
      "Which outcome would make the first version useful?",
      "What should be left out of the first release?",
    ].map(text => ({ id: crypto.randomUUID(), text, state: "pending", answer: null })) };
  }
  if (!current.questions.some(q => q.id === change.payload.id)) return null;
  return { ...current, questions: current.questions.map(q =>
    q.id === change.payload.id ? { ...q, ...change.payload } : q) };
}

// Keep this projection identical for disclosure and future requirements generation.
export function requirementInputs({ idea, goal, questions }: Blueprint) {
  return { idea, goal, answers: questions.flatMap(q =>
    q.state === "answered" ? [{ question: q.text, answer: q.answer }] : []) };
}
