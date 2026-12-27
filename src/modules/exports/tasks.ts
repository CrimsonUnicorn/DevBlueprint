import { reviewExport } from "./readiness";
import { markdownDocument, markdownText } from "./markdown";
import type { Blueprint } from "../blueprint/schema";

type Review = ReturnType<typeof reviewExport>;

export function orderedApprovedTasks({ ordered, approvedTasks }: Review) {
  return ordered.length === approvedTasks.length ? ordered
    : [...approvedTasks].sort((a, b) => a.id.localeCompare(b.id));
}

export function renderTasks(tasks: ReturnType<typeof orderedApprovedTasks>) {
  return markdownDocument("Tasks", tasks.map(({ id, value }) => [
    `## ${markdownText(value.title)}`,
    "",
    `- Task ID: ${id}`,
    `- Requirements: ${value.requirementIds.join(", ")}`,
    `- Prerequisites: ${value.prerequisiteIds.join(", ") || "None"}`,
    "- Acceptance checks:",
    ...value.checks.map(check => `  - ${markdownText(check)}`),
  ].join("\n")));
}

export function previewTasks(blueprint: Blueprint) {
  const review = reviewExport(blueprint);
  return {
    text: renderTasks(orderedApprovedTasks(review)),
    incomplete: review.blockers.length > 0,
    blockers: review.blockers,
  };
}
