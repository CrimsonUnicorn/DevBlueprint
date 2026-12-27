import { z } from "zod";
import { architectureInputs } from "./requirements";
import { approvedWork, work, type Blueprint } from "./schema";

const revision = z.int().positive();
const kind = z.literal("task");
const id = z.uuid();
type Task = Blueprint["tasks"][number];
export type Work = z.infer<typeof work>;
type ReviewTask = { id: string; value: Work };
type Issue = { id?: string; message: string };

export const taskChange = z.discriminatedUnion("action", [
  z.strictObject({
    revision, action: z.literal("draft"),
    payload: z.strictObject({ kind, id: id.nullable(), value: work }),
  }),
  z.strictObject({ revision, action: z.literal("discard"), payload: z.strictObject({ kind, id }) }),
  z.strictObject({ revision, action: z.literal("retire"), payload: z.strictObject({ kind, id }) }),
  z.strictObject({ revision, action: z.literal("approveTasks"), payload: z.strictObject({}) }),
  z.strictObject({
    revision, action: z.literal("status"),
    payload: z.strictObject({ id, status: z.enum(["todo", "in_progress", "done"]) }),
  }),
]);

export type TaskChange = z.infer<typeof taskChange>;

export function canReviewTasks(blueprint: Blueprint) {
  return blueprint.goalConfirmed && architectureInputs(blueprint).length > 0
    && blueprint.architecture.approved !== null && !blueprint.review.architectureRequired;
}

export function taskList(blueprint: Blueprint, includeDrafts: boolean): ReviewTask[] {
  return blueprint.tasks.flatMap(task => {
    const value = includeDrafts ? task.draft ?? task.approved : task.approved;
    return value ? [{ id: task.id, value }] : [];
  });
}

export function reviewTaskList(tasks: ReviewTask[], requirementIds: string[]) {
  const issues: Issue[] = [];
  const byId = new Map(tasks.map(task => [task.id, task]));
  const accepted = new Set(requirementIds);
  const covered = new Set<string>();
  const dependents = new Map<string, string[]>();
  const indegree = new Map<string, number>();

  if (!tasks.length) issues.push({ message: "Add at least one task." });

  for (const { id, value } of tasks) {
    if (!approvedWork.safeParse(value).success)
      issues.push({ id, message: "Add a title, a linked requirement and an acceptance check." });

    const links = new Set(value.requirementIds);
    if (links.size !== value.requirementIds.length)
      issues.push({ id, message: "Remove duplicate requirement links." });
    for (const link of links) {
      if (accepted.has(link)) covered.add(link);
      else issues.push({ id, message: `Requirement ${link} is unavailable or unaccepted.` });
    }

    const prerequisites = new Set(value.prerequisiteIds);
    if (prerequisites.size !== value.prerequisiteIds.length)
      issues.push({ id, message: "Remove duplicate prerequisites." });
    for (const prerequisite of prerequisites) {
      if (prerequisite === id) issues.push({ id, message: "A task cannot require itself." });
      else if (!byId.has(prerequisite))
        issues.push({ id, message: `Prerequisite ${prerequisite} is unavailable.` });
      else dependents.set(prerequisite, [...dependents.get(prerequisite) ?? [], id]);
    }
    indegree.set(id, [...prerequisites].filter(link => link !== id && byId.has(link)).length);
  }

  const uncovered = requirementIds.filter(id => !covered.has(id));
  for (const id of uncovered)
    issues.push({ message: `Accepted requirement ${id} needs a task.` });

  if (byId.size !== tasks.length) {
    issues.push({ message: "Task IDs must be unique." });
    return { ordered: [], issues, uncovered };
  }

  const ready = [...indegree.keys()].filter(id => indegree.get(id) === 0);
  const ordered: ReviewTask[] = [];
  while (ready.length) {
    ready.sort();
    const id = ready.shift()!;
    ordered.push(byId.get(id)!);
    indegree.delete(id);
    for (const dependent of dependents.get(id) ?? []) {
      const count = indegree.get(dependent)! - 1;
      indegree.set(dependent, count);
      if (count === 0) ready.push(dependent);
    }
  }

  if (indegree.size) {
    const path: string[] = [];
    let id = [...indegree.keys()].sort()[0];
    while (!path.includes(id)) {
      path.push(id);
      id = byId.get(id)!.value.prerequisiteIds
        .filter(link => link !== id && indegree.has(link)).sort()[0];
    }
    const cycle = path.slice(path.indexOf(id));
    const message = `Circular prerequisites: ${[...cycle, id].join(" → ")}.`;
    for (const id of cycle) issues.push({ id, message });
  }

  return { ordered, issues, uncovered };
}

export function applyTaskChange(current: Blueprint, change: TaskChange): Blueprint | null {
  if (change.action === "approveTasks") {
    if (!canReviewTasks(current)) return null;
    const review = reviewTaskList(taskList(current, true), architectureInputs(current).map(item => item.id));
    if (review.issues.length) return null;
    return {
      ...current,
      tasks: current.tasks.map(task => ({ ...task, approved: task.draft ?? task.approved, draft: null })),
      review: { ...current.review, tasksRequired: false },
    };
  }

  if (change.action === "draft" && change.payload.id === null) {
    if (!current.architecture.approved || current.tasks.length >= 50) return null;
    const task: Task = { id: crypto.randomUUID(), approved: null, draft: change.payload.value, status: "todo" };
    return { ...current, tasks: [...current.tasks, task] };
  }

  const task = current.tasks.find(task => task.id === change.payload.id);
  if (!task) return null;
  const replace = (updated: Task) => ({
    ...current, tasks: current.tasks.map(item => item.id === task.id ? updated : item),
  });
  if (change.action === "status")
    return task.approved ? replace({ ...task, status: change.payload.status }) : null;
  if (change.action === "draft") return replace({ ...task, draft: change.payload.value });
  if (change.action === "discard" && task.approved)
    return task.draft ? replace({ ...task, draft: null }) : null;
  if (change.action === "retire" ? !task.approved : !task.draft) return null;

  const remaining = current.tasks.filter(item => item.id !== task.id);
  if (remaining.some(item => [item.approved, item.draft].some(value => value?.prerequisiteIds.includes(task.id))))
    return null;
  return {
    ...current, tasks: remaining,
    review: task.approved ? { ...current.review, tasksRequired: true } : current.review,
  };
}
