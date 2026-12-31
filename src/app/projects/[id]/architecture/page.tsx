"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { request, useResource } from "../../../client";
import ResourceFeedback from "../../../resource-feedback";
import type { Architecture, ArchitectureChange } from "@/modules/blueprint/architecture";
import type { Blueprint } from "@/modules/blueprint/schema";
import { architectureInputs } from "@/modules/blueprint/requirements";

type Snapshot = { project: { id: string; name: string; revision: number }; blueprint: Blueprint };
type Pair = { name: string; detail: string };

function PairList({ title, labels, rows, onChange }: {
  title: string; labels: [string, string]; rows: Pair[]; onChange: (rows: Pair[]) => void;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="font-semibold">{title}</legend>
      {rows.map((row, index) => (
        <div key={index} className="grid items-end gap-2 sm:grid-cols-[1fr_2fr_auto]">
          {(["name", "detail"] as const).map((field, i) => (
            <label key={field}>{labels[i]} {index + 1}
              <input className="field" value={row[field]} onChange={event => onChange(
                rows.map((value, j) => j === index ? { ...value, [field]: event.target.value } : value),
              )} />
            </label>
          ))}
          <button className="secondary p-2" aria-label={`Remove ${labels[0]} ${index + 1}`}
            onClick={() => onChange(rows.filter((_, j) => j !== index))}>Remove</button>
        </div>
      ))}
      <button className="secondary" onClick={() => onChange([...rows, { name: "", detail: "" }])}>
        Add {labels[0].toLowerCase()}
      </button>
    </fieldset>
  );
}

type Fields = { stack: Pair[]; modules: Pair[]; folders: string; flow: string };

function toFields(value: Architecture | null): Fields {
  return {
    stack: value?.stack.map(({ technology, reason }) => ({ name: technology, detail: reason })) ?? [],
    modules: value?.modules.map(({ name, responsibility }) => ({ name, detail: responsibility })) ?? [],
    folders: value?.folders ?? "",
    flow: value?.flow.join("\n") ?? "",
  };
}

export default function ArchitecturePage() {
  const { id } = useParams<{ id: string }>();
  return <LoadArchitecture key={id} url={`/api/projects/${encodeURIComponent(id)}`} />;
}

function LoadArchitecture({ url }: { url: string }) {
  const { data, error, retry } = useResource<Snapshot>(url);
  if (!data) return <ResourceFeedback loading="Loading architecture…" error={error} retry={retry} />;
  return <Editor initial={data} url={url} />;
}

function Editor({ initial, url }: { initial: Snapshot; url: string }) {
  const [saved, setSaved] = useState(initial);
  const [edits, setEdits] = useState<Fields | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const { project, blueprint } = saved;
  const { revision } = project;
  const { approved, draft } = blueprint.architecture;
  const inputs = architectureInputs(blueprint);
  const original = toFields(draft ?? approved);
  const fields = edits ?? original;
  const dirty = edits !== null && JSON.stringify(edits) !== JSON.stringify(original);
  const flow = fields.flow.split("\n").map(line => line.trim()).filter(Boolean);
  const valid = fields.folders.trim() && [...fields.stack, ...fields.modules].every(row => row.name.trim() && row.detail.trim());
  const complete = draft && draft.stack.length > 0 && draft.modules.length > 0 && draft.flow.length > 0;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(change: ArchitectureChange) {
    setBusy(true);
    setMessage("");
    try {
      setSaved(await request<Snapshot>(url, "PATCH", change));
      setEdits(null);
      setMessage(change.action === "approveArchitecture" ? "Architecture approved"
        : change.action === "discard" ? "Draft rejected" : "Draft saved");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <a className="secondary" href={`/projects/${project.id}/requirements`}>← Requirements</a>
      <h1 className="text-4xl font-semibold tracking-tight">Architecture</h1>
      {!blueprint.goalConfirmed || !inputs.length ? <p>Confirm the goal and accept a requirement first.</p> : <>
        <p role="status" className="sticky top-2 z-10 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white">
          {busy ? "Saving…" : message || (blueprint.review.architectureRequired ? "Review required" : "Architecture approved")}
          {dirty && !busy && " · Unsaved changes"}
        </p>
        <details className="panel">
          <summary>Accepted requirements</summary>
          <ul className="mt-3 list-disc pl-5 wrap-anywhere">
            {inputs.map(({ id, text }) => <li key={id}>{text}</li>)}
          </ul>
        </details>
        {approved && draft && (
          <details className="panel">
            <summary>Currently approved architecture</summary>
            <dl className="mt-3 space-y-2">
              <dt className="font-semibold">Stack</dt>
              {approved.stack.map(({ technology, reason }, i) => <dd key={i}>{technology}: {reason}</dd>)}
              <dt className="font-semibold">Modules</dt>
              {approved.modules.map(({ name, responsibility }, i) => <dd key={i}>{name}: {responsibility}</dd>)}
              <dt className="font-semibold">Folder tree</dt><dd className="whitespace-pre-wrap">{approved.folders}</dd>
              <dt className="font-semibold">Data flow</dt><dd><ol className="list-decimal pl-5">
                {approved.flow.map((step, i) => <li key={i}>{step}</li>)}
              </ol></dd>
            </dl>
          </details>
        )}
        {!approved && !draft && <div className="panel space-y-3">
          <p>Design your architecture below or start with a reading list example.</p>
          <button className="secondary" disabled={busy || dirty}
            onClick={() => save({ revision, action: "sampleArchitecture", payload: {} })}>Add sample architecture</button>
        </div>}
        <fieldset disabled={busy} className="panel space-y-5">
          <h2 className="text-xl font-semibold">{approved && !draft ? "Approved architecture" : "Architecture draft"}</h2>
          <PairList title="Technology stack" labels={["Technology", "Reason"]} rows={fields.stack}
            onChange={stack => setEdits({ ...fields, stack })} />
          <PairList title="Modules" labels={["Module", "Responsibility"]} rows={fields.modules}
            onChange={modules => setEdits({ ...fields, modules })} />
          <div>
            <label htmlFor="folder-tree">Folder tree</label>
            <textarea id="folder-tree" rows={4} className="field font-mono" value={fields.folders}
              onChange={event => setEdits({ ...fields, folders: event.target.value })} />
          </div>
          <div>
            <label htmlFor="data-flow">Data flow (one step per line)</label>
            <textarea id="data-flow" rows={4} className="field" value={fields.flow}
              onChange={event => setEdits({ ...fields, flow: event.target.value })} />
          </div>
          {draft && !complete && <p className="text-sm">Add a technology, a module and a data flow step before approval.</p>}
          <div className="flex flex-wrap items-center gap-4">
            <button className="primary" disabled={!dirty || !valid} onClick={() => save({
              revision, action: "draft", payload: { kind: "architecture", id: null, value: {
                stack: fields.stack.map(({ name, detail }) => ({ technology: name, reason: detail })),
                modules: fields.modules.map(({ name, detail }) => ({ name, responsibility: detail })),
                folders: fields.folders, flow,
              } },
            })}>Save draft</button>
            {dirty && <button className="secondary" onClick={() => setEdits(null)}>Undo edits</button>}
            {draft && <>
              <button className="secondary" disabled={dirty || !complete}
                onClick={() => save({ revision, action: "approveArchitecture", payload: { useDraft: true } })}>Approve draft</button>
              <button className="secondary" disabled={dirty}
                onClick={() => save({ revision, action: "discard", payload: { kind: "architecture", id: null } })}>Reject draft</button>
            </>}
            {approved && blueprint.review.architectureRequired && (
              <button className="secondary" disabled={dirty}
                onClick={() => save({ revision, action: "approveArchitecture", payload: { useDraft: false } })}>
                Reconfirm approved architecture
              </button>
            )}
          </div>
        </fieldset>
        {approved && !blueprint.review.architectureRequired && (
          <a className="secondary" href={`/projects/${project.id}/tasks`}>Review tasks →</a>
        )}
      </>}
    </div>
  );
}
