export const documentNames = [
  "AGENTS.md",
  "PRD.md",
  "ARCHITECTURE.md",
  "PLAN.md",
  "TASKS.md",
  "PROGRESS.md",
  "DECISIONS.md",
] as const;

export const exportItems = [...documentNames, "ZIP"] as const;
export type DocumentName = typeof documentNames[number];
export type ExportItem = typeof exportItems[number];
