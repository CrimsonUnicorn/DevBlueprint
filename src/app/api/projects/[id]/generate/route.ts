import { withProjects } from "@/server/http";
import { generateProject } from "@/server/generation";

export async function POST(request: Request, { params }: RouteContext<"/api/projects/[id]/generate">) {
  const { id } = await params;
  return withProjects(request, (store, body) => generateProject(store, id, body));
}
