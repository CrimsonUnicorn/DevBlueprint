import { architectureInputs } from "../blueprint/requirements";
import { canReviewTasks, reviewTaskList, taskList } from "../blueprint/tasks";
import type { Blueprint } from "../blueprint/schema";

function markdownText(value: string) {
  return value.replace(/[\r\n]+/g, " ").replace(/[&<>]/g, char => (
    char === "&" ? "&amp;" : char === "<" ? "&lt;" : "&gt;"
  )).replace(/[\\`*_{}\[\]()#!|~]/g, "\\$&");
}

export function previewTasks(blueprint: Blueprint) {
  const approved = taskList(blueprint, false);
  const { ordered, issues } = reviewTaskList(approved, architectureInputs(blueprint).map(item => item.id));
  const tasks = ordered.length === approved.length ? ordered : approved.sort((a, b) => a.id.localeCompare(b.id));
  const sections = tasks.map(({ id, value }) => [
    `## ${markdownText(value.title)}`,
    "",
    `- Task ID: ${id}`,
    `- Requirements: ${value.requirementIds.join(", ")}`,
    `- Prerequisites: ${value.prerequisiteIds.join(", ") || "None"}`,
    "- Acceptance checks:",
    ...value.checks.map(check => `  - ${markdownText(check)}`),
  ].join("\n"));
  return {
    text: ["# Tasks", ...sections].join("\n\n") + "\n",
    incomplete: !canReviewTasks(blueprint) || blueprint.review.tasksRequired || issues.length > 0
      || blueprint.questions.some(question => question.state === "pending"),
  };
}
