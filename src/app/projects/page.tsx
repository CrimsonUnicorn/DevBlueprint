"use client";

import { useState } from "react";
import { request, useResource } from "../client";
import ResourceFeedback from "../resource-feedback";

type Summary = { id: string; name: string; updatedAt: string };

export default function Projects() {
  const { data, error, retry } = useResource<{ projects: Summary[] }>("/api/projects");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  if (!data) return <ResourceFeedback loading="Opening workspace…" error={error} retry={retry} />;
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <section className="space-y-4">
        <h1 className="text-4xl font-semibold tracking-tight">Your projects</h1>
        {!data.projects.length && <p>Create a project to start your first brief.</p>}
        {data.projects.map(project => (
          <a key={project.id} href={`/projects/${project.id}/brief`} className="panel block hover:border-blue-600">
            <h2 className="font-semibold wrap-anywhere">{project.name}</h2>
            <p className="mt-2 text-sm text-slate-600">Edited {new Date(project.updatedAt).toLocaleString()}</p>
          </a>
        ))}
      </section>
      <form className="panel space-y-5 self-start" method="post" onSubmit={async event => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setBusy(true);
        try {
          const result = await request<{ project: Summary }>("/api/projects", "POST", Object.fromEntries(form));
          location.assign(`/projects/${result.project.id}/brief`);
        } catch (error) {
          setMessage(error instanceof Error ? error.message : "Could not create project.");
          setBusy(false);
        }
      }}>
        <h2 className="text-xl font-semibold">New project</h2>
        <label>Name<input required className="field" name="name" /></label>
        <label>Idea<textarea required className="field" name="idea" rows={5} /></label>
        <p className="text-sm text-slate-600">Use fictional examples. Leave out personal information and secrets.</p>
        <button className="primary" disabled={busy}>{busy ? "Creating…" : "Create project"}</button>
        <p role="alert" className="feedback">{message}</p>
      </form>
    </div>
  );
}
