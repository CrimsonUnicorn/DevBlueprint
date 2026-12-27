import { withProjects } from "@/server/http";
import { personalGeneration } from "@/server/personal-generation";

export async function POST(request: Request, { params }: RouteContext<"/api/projects/[id]/generate/personal">) {
  const { id } = await params;
  return withProjects(request, (store, body, owner) => personalGeneration(store, owner, id, body));
}
