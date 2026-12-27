import { withProjects } from "@/server/http";
import { documentPreview } from "@/server/exports";

export async function GET(request: Request, { params }: RouteContext<"/api/projects/[id]/preview">) {
  const { id } = await params;
  const item = new URL(request.url).searchParams.get("item");
  return withProjects(request, store => documentPreview(store, id, item));
}
