"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { request, useResource } from "../../../client";
import { generationInput, generationStages, type Stage } from "@/modules/generation/stages";
import type { Blueprint } from "@/modules/blueprint/schema";

type Snapshot = {
  project: { revision: number };
  blueprint: Blueprint;
  generationProvider: { id: string; label: string } | null;
};

const editorPaths = { questions: "brief", requirements: "requirements", architecture: "architecture", tasks: "tasks" };

export default function GeneratePage() {
  const { id } = useParams<{ id: string }>();
  return <Load key={id} projectUrl={`/projects/${encodeURIComponent(id)}`} />;
}

function Load({ projectUrl }: { projectUrl: string }) {
  const { data, error } = useResource<Snapshot>(`/api${projectUrl}`);
  if (!data) return <p role="status">{error || "Loading saved inputs…"}</p>;
  return <Generation initial={data} projectUrl={projectUrl} />;
}

function Generation({ initial, projectUrl }: { initial: Snapshot; projectUrl: string }) {
  const [saved, setSaved] = useState(initial);
  const [stage, setStage] = useState<Stage>("questions");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const { blueprint, generationProvider, project } = saved;
  const input = generationInput(blueprint, stage);

  async function generate() {
    if (!input || !generationProvider) return;
    setBusy(true);
    setMessage("");
    try {
      const next = await request<Snapshot>(`/api${projectUrl}/generate`, "POST", {
        revision: project.revision, stage, expectedProvider: generationProvider.id,
      });
      setSaved(next);
      setMessage(stage === "questions" && !next.blueprint.questions.length
        ? "No clarification questions were returned." : "Draft saved for review.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Generation failed.");
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <a className="secondary" href={`${projectUrl}/brief`}>← Project brief</a>
      <h1 className="text-4xl font-semibold tracking-tight">Generate drafts</h1>
      <div className="panel space-y-4">
        <label>Stage
          <select className="field capitalize" disabled={busy} value={stage}
            onChange={event => { setStage(event.target.value as Stage); setMessage(""); }}>
            {generationStages.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        {generationProvider ? <p>Recipient: {generationProvider.label}. {generationProvider.id === "local-stub"
          ? "The stub uses reading-list fixtures and makes no external requests."
          : "Google receives the saved inputs below for token counting and generation. Use fictional data only. Unpaid inputs and outputs may be reviewed by people and used to improve Google products."}</p>
          : <p>Generation is unavailable. You can edit and review drafts manually.</p>}
        {input ? <>
          <h2 className="font-semibold">Saved inputs for this request</h2>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words text-sm">{JSON.stringify(input, null, 2)}</pre>
        </> : <p>Check the confirmed goal, required reviews and any existing drafts in the editor.</p>}
        <div className="flex flex-wrap gap-3">
          <button className="primary" disabled={!input || !generationProvider || busy} onClick={generate}>Generate draft</button>
          <a className="secondary" href={`${projectUrl}/${editorPaths[stage]}`}>Open {stage === "questions" ? "brief" : stage} editor</a>
        </div>
        <p role="status">{busy ? "Generating…" : message}</p>
      </div>
    </div>
  );
}
