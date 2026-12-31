"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { request, useResource } from "../../../client";
import ResourceFeedback from "../../../resource-feedback";
import { architectureInputs, type RequirementChange } from "@/modules/blueprint/requirements";
import type { Blueprint } from "@/modules/blueprint/schema";

type Snapshot = { project: { id: string; name: string; revision: number }; blueprint: Blueprint };
type Requirement = Blueprint["requirements"][number];
type Fields = { text: string; reason: string };

export default function RequirementsPage() {
  const { id } = useParams<{ id: string }>();
  return <LoadRequirements key={id} url={`/api/projects/${encodeURIComponent(id)}`} />;
}

function LoadRequirements({ url }: { url: string }) {
  const { data, error, retry } = useResource<Snapshot>(url);
  if (!data) return <ResourceFeedback loading="Loading requirements…" error={error} retry={retry} />;
  return <Editor initial={data} url={url} />;
}

function Editor({ initial, url }: { initial: Snapshot; url: string }) {
  const [saved, setSaved] = useState(initial);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [edits, setEdits] = useState<Record<string, Fields>>({});
  const { project, blueprint } = saved;
  const { revision } = project;
  const accepted = architectureInputs(blueprint);
  const dirty = Object.keys(edits).length > 0;
  const pending = blueprint.questions.some(q => q.state === "pending");
  const briefUrl = `/projects/${project.id}/brief`;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(change: RequirementChange) {
    setBusy(true);
    setMessage("");
    try {
      const next = await request<Snapshot>(url, "PATCH", change);
      setSaved(next);
      if (change.action === "draft") {
        const key = change.payload.id ?? "new";
        setEdits(previous => {
          const copy = { ...previous };
          delete copy[key];
          return copy;
        });
      }
      setMessage(change.action === "acceptRequirement" ? "Requirement accepted"
        : change.action === "discard" ? "Draft rejected" : "Draft saved");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed. Please try again.");
    } finally { setBusy(false); }
  }

  function fields(item?: Requirement) {
    const key = item?.id ?? "new";
    const base = item?.draft ?? item?.approved;
    const original = { text: base?.text ?? "", reason: base?.reason ?? "" };
    const values = edits[key] ?? original;
    const changed = !!edits[key];
    function update(value: Fields) {
      const copy = { ...edits };
      if (value.text === original.text && value.reason === original.reason) delete copy[key];
      else copy[key] = value;
      setEdits(copy);
      setMessage("");
    }

    return (
      <fieldset disabled={busy} className="space-y-4">
        <div>
          <label htmlFor={`behavior-${key}`}>{item ? "Behavior" : "New behavior"}</label>
          <textarea id={`behavior-${key}`} rows={2} className="field" value={values.text}
            onChange={e => update({ ...values, text: e.target.value })} />
        </div>
        <div>
          <label htmlFor={`reason-${key}`}>{item ? "Reason (optional)" : "New reason (optional)"}</label>
          <input id={`reason-${key}`} className="field" value={values.reason}
            onChange={e => update({ ...values, reason: e.target.value })} />
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <button className="primary" disabled={!changed || !values.text.trim()}
            onClick={() => save({ revision, action: "draft", payload: {
              kind: "requirement", id: item?.id ?? null,
              value: { text: values.text, reason: values.reason.trim() || null },
            } })}>{item ? "Save draft" : "Add draft"}</button>
          {changed && <button className="secondary" onClick={() => update(original)}>Undo edits</button>}
          {item?.draft && <>
            <button className="secondary" disabled={changed}
              onClick={() => save({ revision, action: "acceptRequirement", payload: { id: item.id } })}>Accept draft</button>
            <button className="secondary" disabled={changed}
              onClick={() => save({ revision, action: "discard", payload: { kind: "requirement", id: item.id } })}>Reject draft</button>
          </>}
        </div>
      </fieldset>
    );
  }

  return (
    <div className="space-y-6">
      <a href={briefUrl} className="secondary">← Project brief</a>
      <p className="eyebrow wrap-anywhere">{project.name} · Revision {revision}</p>
      <h1 className="text-4xl font-semibold tracking-tight">Requirements</h1>
      {!blueprint.goalConfirmed ? <p>Confirm your goal in the project brief first.</p> : <>
        <p className="wrap-anywhere">{blueprint.goal}</p>
        <p role="status" className="sticky top-2 z-10 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white">
          {accepted.length} accepted · {busy ? "Saving…" : message || "Review each draft"}
          {dirty && !busy && " · Unsaved changes"}
        </p>
        {!blueprint.requirements.length && (
          <section className="panel space-y-4">
            <p>Write a behavior below or try two sample drafts for a shared reading list. No AI request is made.</p>
            {pending && <p>Answer or defer the remaining questions in the brief to use samples.</p>}
            <button className="secondary" disabled={pending || busy}
              onClick={() => save({ revision, action: "sampleRequirements", payload: {} })}>Add sample requirements</button>
          </section>
        )}
        {blueprint.requirements.map(item => (
          <article key={item.id} className="panel space-y-4">
            <h2 className="eyebrow wrap-anywhere">{item.draft ? "Draft" : "Accepted"} · {item.id}</h2>
            {item.approved && <div className="rounded-lg bg-blue-50 p-4 wrap-anywhere">
              <p className="font-semibold">Currently accepted</p>
              <p>{item.approved.text}</p>
              {item.approved.reason && <p className="mt-2 text-sm text-slate-700">{item.approved.reason}</p>}
            </div>}
            {fields(item)}
          </article>
        ))}
        {blueprint.requirements.length < 25
          ? <section className="panel space-y-4"><h2 className="text-xl font-semibold">New requirement</h2>{fields()}</section>
          : <p>Limit reached (25 requirements).</p>}
        <section className="panel space-y-3">
          <h2 className="text-xl font-semibold">Inputs for architecture</h2>
          {blueprint.architecture.approved && blueprint.review.architectureRequired && (
            <p>Review the architecture and task list against the current requirements before exporting.</p>
          )}
          {accepted.length ? (
            <a className="secondary" href={`/projects/${project.id}/architecture`}>Review architecture →</a>
          ) : <p>Accept at least one requirement to continue.</p>}
          <pre className="text-sm whitespace-pre-wrap wrap-anywhere">{JSON.stringify(accepted, null, 2)}</pre>
        </section>
      </>}
    </div>
  );
}
