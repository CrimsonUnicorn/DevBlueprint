import { withProjects } from "@/server/http";
import { downloadExport } from "@/server/exports";

export async function POST(request: Request, { params }: RouteContext<"/api/projects/[id]/download">) {
  const { id } = await params;
  return withProjects(request, (store, body) => downloadExport(store, id, body));
}
