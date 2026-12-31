"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { request, useResource } from "../../../client";
import ResourceFeedback from "../../../resource-feedback";
import { generationInput, generationStages, type Stage } from "@/modules/generation/stages";
import { connectorRequest, modelStorage, pairingStorage, type Connection } from "@/modules/generation/connections";
import type { Blueprint } from "@/modules/blueprint/schema";

type Snapshot = {
  project: { revision: number };
  blueprint: Blueprint;
  personalAIEnabled?: boolean;
  generationProvider: { id: string; label: string } | null;
};

const editorPaths = { questions: "brief", requirements: "requirements", architecture: "architecture", tasks: "tasks" };

export default function GeneratePage() {
  const { id } = useParams<{ id: string }>();
  return <Load key={id} projectUrl={`/projects/${encodeURIComponent(id)}`} />;
}

function Load({ projectUrl }: { projectUrl: string }) {
  const { data, error, retry } = useResource<Snapshot>(`/api${projectUrl}`);
  if (!data) return <ResourceFeedback loading="Loading saved inputs…" error={error} retry={retry} />;
  return <Generation initial={data} projectUrl={projectUrl} />;
}

function Generation({ initial, projectUrl }: { initial: Snapshot; projectUrl: string }) {
  const [saved, setSaved] = useState(initial);
  const [stage, setStage] = useState<Stage>("questions");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const { blueprint, generationProvider, project } = saved;
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selection, setSelection] = useState("");
  const [connectionReady, setConnectionReady] = useState(!initial.personalAIEnabled);
  const options = connections.flatMap(connection => connection.models.map(model => ({
    connection, model, value: `${connection.id}:${model}`,
  })));
  const personal = options.find(option => option.value === selection);
  useEffect(() => {
    if (!initial.personalAIEnabled) return;
    if (!sessionStorage.getItem(pairingStorage)) {
      queueMicrotask(() => setConnectionReady(true));
      return;
    }
    let active = true;
    connectorRequest<{ connections: Connection[] }>("/status", {})
      .then(data => {
        if (active) {
          setConnections(data.connections);
          setSelection(sessionStorage.getItem(modelStorage) ?? "");
        }
      })
      .catch(error => {
        if (active) {
          setMessage(error.message);
          setSelection(sessionStorage.getItem(modelStorage) ?? "");
        }
      }).finally(() => { if (active) setConnectionReady(true); });
    return () => { active = false; };
  }, [initial.personalAIEnabled]);
  const input = generationInput(blueprint, stage);

  async function generate() {
    if (!connectionReady || !input || (selection ? !personal : !generationProvider)) return;
    setBusy(true);
    setMessage("");
    try {
      let next: Snapshot;
      if (personal) {
        const url = `/api${projectUrl}/generate/personal`;
        const prepared = await request<{ permit: string; payload: object }>(url, "POST", {
          action: "prepare", revision: project.revision, stage,
          connection: personal.connection.id, provider: personal.connection.provider, model: personal.model,
        });
        const { output } = await connectorRequest<{ output: unknown }>("/generate", prepared);
        next = await request<Snapshot>(url, "POST", { action: "complete", permit: prepared.permit, output });
      } else {
        next = await request<Snapshot>(`/api${projectUrl}/generate`, "POST", {
          revision: project.revision, stage, expectedProvider: generationProvider?.id,
        });
      }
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
        {saved.personalAIEnabled && <div className="space-y-2">
          <label>Model
            <select className="field" disabled={busy} value={selection} onChange={event => setSelection(event.target.value)}>
              <option value="">App-managed{generationProvider ? ` · ${generationProvider.label}` : ""}</option>
              {selection && !personal && <option value={selection}>Personal model unavailable</option>}
              {options.map(option => <option key={option.value} value={option.value}>
                {option.connection.provider} · {option.model} (personal)
              </option>)}
            </select>
          </label>
          <Link className="secondary" href="/projects/settings/connections">Connect AI</Link>
        </div>}
        {personal ? <p>Recipient: {personal.connection.provider} ({personal.model}). The saved inputs below go to this provider using your own key and quota.</p>
          : generationProvider ? <p>Recipient: {generationProvider.label}. {generationProvider.id === "local-stub"
          ? "The stub uses reading-list fixtures and makes no external requests."
          : "Google receives the saved inputs below for token counting and generation. Use fictional data only. Unpaid inputs and outputs may be reviewed by people and used to improve Google products."}</p>
          : <p>Generation is unavailable. You can edit and review drafts manually.</p>}
        {input ? <>
          <h2 className="font-semibold">Saved inputs for this request</h2>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words text-sm">{JSON.stringify(input, null, 2)}</pre>
        </> : <p>Check the confirmed goal, required reviews and any existing drafts in the editor.</p>}
        <div className="flex flex-wrap gap-3">
          <button className="primary" disabled={!connectionReady || !input || (selection ? !personal : !generationProvider) || busy} onClick={generate}>Generate draft</button>
          <a className="secondary" href={`${projectUrl}/${editorPaths[stage]}`}>Open {stage === "questions" ? "brief" : stage} editor</a>
        </div>
        <p role="status">{busy ? "Generating…" : message}</p>
      </div>
    </div>
  );
}
