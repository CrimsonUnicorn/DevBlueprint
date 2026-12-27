import { withProjects } from "@/server/http";
import { confirmExport } from "@/server/exports";

export async function POST(request: Request, { params }: RouteContext<"/api/projects/[id]/confirm-export">) {
  const { id } = await params;
  return withProjects(request, (store, body) => confirmExport(store, id, body));
}
