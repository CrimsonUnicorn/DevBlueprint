import { withProjects } from "@/server/http";
import { projectById } from "@/server/projects";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  const { id } = await params;
  return withProjects(request, store => projectById(store, id));
}

export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;
  return withProjects(request, (store, body) => projectById(store, id, body));
}
