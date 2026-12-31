import { notFound, redirect } from "next/navigation";
import { z } from "zod";

export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  redirect(`/projects/${id}/brief`);
}
