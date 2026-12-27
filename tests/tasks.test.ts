import { describe, expect, it } from "vitest";
import { newBlueprint, type Blueprint } from "../src/modules/blueprint/schema";
import { applyTaskChange, reviewTaskList, type Work } from "../src/modules/blueprint/tasks";
import { previewTasks } from "../src/modules/exports/tasks";

const ids = Array.from({ length: 6 }, (_, i) => `550e8400-e29b-41d4-a716-44665544000${i}`);
const [a, b, c, d, first, second] = ids;

function work(prerequisiteIds: string[] = [], requirementIds = [first]): Work {
  return { title: "Edit reading list", requirementIds, checks: ["As a guest, verify saving is rejected."], prerequisiteIds };
}

function project(): Blueprint {
  return {
    ...newBlueprint("Reading list"),
    goalConfirmed: true,
    requirements: [first, second].map(id => ({ id, approved: { text: "Protect edits", reason: null }, draft: null })),
    architecture: { approved: { stack: [{ technology: "SQLite", reason: "Store the list" }],
      modules: [{ name: "List", responsibility: "Manage books" }], folders: "src/", flow: ["Save the edit"] }, draft: null },
    review: { architectureRequired: false, tasksRequired: true },
    tasks: [
      { id: a, approved: work(), draft: { ...work([b]), title: "Revised task" }, status: "done" },
      { id: b, approved: null, draft: work([], [first, second]), status: "todo" },
    ],
  };
}

describe("task reviews", () => {
  it("orders shared prerequisites and disconnected tasks by stable IDs", () => {
    const tasks = [
      { id: a, value: work([b]) },
      { id: b, value: work([], [first, second]) },
      { id: c, value: work([b], [second]) },
      { id: d, value: work([], [second]) },
    ];
    for (const proposed of [tasks, [...tasks].reverse()]) {
      const review = reviewTaskList(proposed, [first, second]);
      expect(review.issues).toEqual([]);
      expect(review.ordered.map(task => task.id)).toEqual([b, a, c, d]);
    }
  });

  it("reports duplicate, missing and self links and incomplete coverage", () => {
    const review = reviewTaskList([{ id: a, value: work([a, b, b], [first, first, b]) }], [first, second]);
    expect(review.uncovered).toEqual([second]);
    expect(review.issues.map(issue => issue.message)).toEqual([
      "Remove duplicate requirement links.",
      `Requirement ${b} is unavailable or unaccepted.`,
      "Remove duplicate prerequisites.",
      "A task cannot require itself.",
      `Prerequisite ${b} is unavailable.`,
      `Accepted requirement ${second} needs a task.`,
    ]);
  });

  it("reports the actual cycle even when a dependent sorts before the cycle", () => {
    const review = reviewTaskList([
      { id: a, value: work([b]) },
      { id: b, value: work([c]) },
      { id: c, value: work([d]) },
      { id: d, value: work([b]) },
    ], [first]);
    expect(review.issues.map(issue => issue.id)).toEqual([b, c, d]);
    expect(review.issues[0].message).toContain([b, c, d, b].join(" → "));
  });

  it("rejects duplicate task IDs without traversing ambiguous edges", () => {
    const review = reviewTaskList([
      { id: a, value: work([b]) }, { id: a, value: work() }, { id: b, value: work() },
    ], [first]);
    expect(review.issues).toContainEqual({ message: "Task IDs must be unique." });
  });

  it("approves the proposed list atomically and retains manual status", () => {
    const current = project();
    const approve = { revision: 1, action: "approveTasks", payload: {} } as const;
    expect(applyTaskChange({ ...current, tasks: [current.tasks[0]] }, approve)).toBeNull();
    expect(applyTaskChange({ ...current, review: { ...current.review, architectureRequired: true } }, approve)).toBeNull();
    const next = applyTaskChange(current, approve)!;
    expect(next.review.tasksRequired).toBe(false);
    expect(next.tasks).toEqual(current.tasks.map(task => ({ ...task, approved: task.draft, draft: null })));
    expect(applyTaskChange(next, approve)).toEqual(next);
    expect(applyTaskChange(current, { revision: 1, action: "status", payload: { id: b, status: "done" } })).toBeNull();
    for (const status of ["todo", "in_progress", "done"] as const) {
      const updated = applyTaskChange(next, { revision: 1, action: "status", payload: { id: a, status } })!;
      expect(updated.tasks[0]).toEqual({ ...next.tasks[0], status });
      expect(previewTasks(updated)).toEqual(previewTasks(next));
    }
  });

  it("rejects removal of a referenced task and preserves approved work when discarding a draft", () => {
    const current = project();
    expect(applyTaskChange(current, { revision: 1, action: "discard", payload: { kind: "task", id: b } })).toBeNull();
    const discarded = applyTaskChange(current, { revision: 1, action: "discard", payload: { kind: "task", id: a } })!;
    expect(discarded.tasks[0]).toEqual({ ...current.tasks[0], draft: null });
    const retired = applyTaskChange(discarded, { revision: 1, action: "retire", payload: { kind: "task", id: a } })!;
    expect(retired.tasks.map(task => task.id)).toEqual([b]);
    expect(retired.review.tasksRequired).toBe(true);
  });

  it("renders approved tasks only, in graph order, with escaped text and a final newline", () => {
    const current = project();
    expect(previewTasks(current)).toMatchObject({ incomplete: true });
    expect(previewTasks(current).text).not.toContain("Revised task");
    const approved = applyTaskChange(current, { revision: 1, action: "approveTasks", payload: {} })!;
    approved.tasks[0].approved!.title = "<script>\n# *Edited*";
    const preview = previewTasks(approved);
    expect(preview.incomplete).toBe(false);
    expect(preview.text).toContain("## &lt;script&gt; \\# \\*Edited\\*");
    expect(preview.text.indexOf(b)).toBeLessThan(preview.text.indexOf(a));
    expect(preview.text.endsWith("\n")).toBe(true);
  });
});
