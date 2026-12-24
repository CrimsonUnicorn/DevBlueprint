import { withProjects, json } from "@/server/http";
import { createProject } from "@/server/projects";

export function GET(request: Request) {
  return withProjects(request, async store => json({ projects: await store.list() }));
}

export function POST(request: Request) {
  return withProjects(request, createProject);
}
