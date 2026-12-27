import { z } from "zod";
import { requirementInputs } from "../blueprint/brief";
import { approvedArchitecture, behavior, blueprintSchema, type Blueprint } from "../blueprint/schema";
import { canReviewTasks, reviewTaskList } from "../blueprint/tasks";

export const generationStages = ["questions", "requirements", "architecture", "tasks"] as const;
export type Stage = typeof generationStages[number];

const text = z.string().trim().min(1);
const taskOutput = z.strictObject({
  key: text,
  title: text,
  requirementIds: z.array(z.uuid()).min(1),
  checks: z.array(text).min(1),
  prerequisiteKeys: z.array(text),
});

export const outputSchemas = {
  questions: z.array(text).max(5).refine(items => new Set(items).size === items.length),
  requirements: z.array(behavior).min(1).max(25),
  architecture: approvedArchitecture,
  tasks: z.array(taskOutput).min(1).max(50),
};

export function generationInput(blueprint: Blueprint, stage: Stage) {
  if (!blueprint.goalConfirmed) return null;
  const requirements = blueprint.requirements.flatMap(({ id, approved }) => approved ? [{ id, ...approved }] : []);
  switch (stage) {
    case "questions":
      return blueprint.questions.length ? null : { idea: blueprint.idea, goal: blueprint.goal };
    case "requirements":
      return blueprint.requirements.length || blueprint.questions.some(question => question.state === "pending")
        ? null : requirementInputs(blueprint);
    case "architecture":
      return !requirements.length || blueprint.architecture.draft ? null : { requirements };
    case "tasks":
      return blueprint.tasks.length || !canReviewTasks(blueprint) || !blueprint.architecture.approved
        ? null : { requirements, architecture: blueprint.architecture.approved };
  }
}

export type GenerationInput = NonNullable<ReturnType<typeof generationInput>>;

function generatedTasks(blueprint: Blueprint, raw: unknown) {
  const items = outputSchemas.tasks.parse(raw);
  const keys = new Set(items.map(item => item.key));
  if (keys.size !== items.length || items.some(item => item.prerequisiteKeys.some(key => !keys.has(key))))
    return null;
  const byKey = new Map(items.map(({ key }) => [key, crypto.randomUUID()]));
  const tasks = items.map(({ key, prerequisiteKeys, ...value }) => ({
    id: byKey.get(key)!,
    value: { ...value, prerequisiteIds: prerequisiteKeys.map(link => byKey.get(link)!) },
  }));
  const accepted = blueprint.requirements.filter(item => item.approved).map(item => item.id);
  if (reviewTaskList(tasks, accepted).issues.length) return null;
  return tasks.map(({ id, value }) => ({ id, draft: value, approved: null, status: "todo" as const }));
}

export function generatedBlueprint(blueprint: Blueprint, stage: Stage, raw: unknown): Blueprint | null {
  try {
    let next: Blueprint;
    switch (stage) {
      case "questions":
        next = { ...blueprint, questions: outputSchemas.questions.parse(raw).map(text => ({
          id: crypto.randomUUID(), text, state: "pending", answer: null,
        })) };
        break;
      case "requirements":
        next = { ...blueprint, requirements: outputSchemas.requirements.parse(raw).map(draft => ({
          id: crypto.randomUUID(), draft, approved: null,
        })) };
        break;
      case "architecture":
        next = { ...blueprint, architecture: {
          ...blueprint.architecture, draft: outputSchemas.architecture.parse(raw),
        } };
        break;
      case "tasks": {
        const tasks = generatedTasks(blueprint, raw);
        if (!tasks) return null;
        next = { ...blueprint, tasks };
        break;
      }
    }
    return blueprintSchema.parse(next);
  } catch (error) {
    if (error instanceof z.ZodError) return null;
    throw error;
  }
}
