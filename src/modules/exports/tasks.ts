import { reviewExport } from "./readiness";
import type { Blueprint } from "../blueprint/schema";

function markdownText(value: string) {
  return value.replace(/[\r\n]+/g, " ").replace(/[&<>]/g, char => (
    char === "&" ? "&amp;" : char === "<" ? "&lt;" : "&gt;"
  )).replace(/[\\`*_{}\[\]()#!|~]/g, "\\$&");
}

export function previewTasks(blueprint: Blueprint) {
  const { approvedTasks, ordered, blockers } = reviewExport(blueprint);
  const tasks = ordered.length === approvedTasks.length ? ordered
    : approvedTasks.sort((a, b) => a.id.localeCompare(b.id));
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
    incomplete: blockers.length > 0,
    blockers,
  };
}
