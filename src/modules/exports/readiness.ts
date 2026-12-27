import { architectureInputs } from "../blueprint/requirements";
import type { Blueprint } from "../blueprint/schema";
import { reviewTaskList, taskList } from "../blueprint/tasks";

type Blocker = {
  stage: "brief" | "requirements" | "architecture" | "tasks";
  message: string;
};

export function reviewExport(blueprint: Blueprint) {
  const requirements = architectureInputs(blueprint);
  const approvedTasks = taskList(blueprint, false);
  const { ordered, issues } = reviewTaskList(approvedTasks, requirements.map(item => item.id));
  const blockers: Blocker[] = [];

  if (!blueprint.goalConfirmed)
    blockers.push({ stage: "brief", message: "Confirm the project goal." });
  if (blueprint.questions.some(question => question.state === "pending"))
    blockers.push({ stage: "brief", message: "Answer or defer the remaining questions." });
  if (!requirements.length)
    blockers.push({ stage: "requirements", message: "Accept at least one requirement." });
  if (!blueprint.architecture.approved)
    blockers.push({ stage: "architecture", message: "Approve the architecture." });
  else if (blueprint.review.architectureRequired)
    blockers.push({ stage: "architecture", message: "Review the architecture against the current requirements." });
  if (!approvedTasks.length)
    blockers.push({ stage: "tasks", message: "Approve the task list." });
  else if (issues.length)
    blockers.push({ stage: "tasks", message: "Review task coverage and prerequisites, then approve the task list." });
  else if (blueprint.review.tasksRequired)
    blockers.push({ stage: "tasks", message: "Review the approved tasks against the current requirements and architecture." });

  return { approvedTasks, ordered, blockers };
}
