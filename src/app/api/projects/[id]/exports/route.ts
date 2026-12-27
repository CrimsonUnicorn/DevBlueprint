import { withProjects } from "@/server/http";
import { listExports } from "@/server/exports";

export async function GET(request: Request, { params }: RouteContext<"/api/projects/[id]/exports">) {
  const { id } = await params;
  return withProjects(request, store => listExports(store, id));
}
