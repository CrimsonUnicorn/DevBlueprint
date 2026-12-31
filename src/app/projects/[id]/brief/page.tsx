"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { request, useResource } from "../../../client";
import ResourceFeedback from "../../../resource-feedback";
import type { Blueprint } from "@/modules/blueprint/schema";
import { requirementInputs, type Change } from "@/modules/blueprint/brief";

type Snapshot = { project: { id: string; name: string; revision: number }; blueprint: Blueprint };

export default function BriefPage() {
  const { id } = useParams<{ id: string }>();
  return <LoadBrief key={id} url={`/api/projects/${encodeURIComponent(id)}`} />;
}

function LoadBrief({ url }: { url: string }) {
  const { data, error, retry } = useResource<Snapshot>(url);
  if (!data) return <ResourceFeedback loading="Loading brief…" error={error} retry={retry} />;
  return <Editor initial={data} url={url} />;
}

function Editor({ initial, url }: { initial: Snapshot; url: string }) {
  const [saved, setSaved] = useState(initial);
  const { project, blueprint } = saved;
  const [name, setName] = useState(project.name);
  const [idea, setIdea] = useState(blueprint.idea);
  const [goal, setGoal] = useState(blueprint.goal);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const changed = name !== project.name || idea !== blueprint.idea || goal !== blueprint.goal;
  const dirty = changed || Object.keys(answers).length > 0;
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(change: Change) {
    setBusy(true);
    setMessage("");
    try {
      const next = await request<Snapshot>(url, "PATCH", change);
      setSaved(next);
      if (change.action === "brief") {
        setName(next.project.name);
        setIdea(next.blueprint.idea);
        setGoal(next.blueprint.goal);
      } else if (change.action === "answer") {
        setAnswers(previous => {
          const copy = { ...previous };
          delete copy[change.payload.id];
          return copy;
        });
      }
      setMessage("Saved");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed. Try again.");
    } finally { setBusy(false); }
  }

  const revision = project.revision;
  return (
    <div className="space-y-6">
      <p className="eyebrow">Project brief · Revision {revision}</p>
      <h1 className="text-4xl font-semibold tracking-tight wrap-anywhere">{project.name}</h1>
      <p role="status" className="sticky top-2 z-10 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white">
        {busy ? "Saving…" : message || "Saved brief"}{dirty && !busy && " · Unsaved changes"}
      </p>
      <fieldset disabled={busy} className="panel space-y-5">
        <label>Project name<input className="field" value={name} onChange={e => setName(e.target.value)} /></label>
        <label>Original idea<textarea className="field" rows={4} value={idea} onChange={e => setIdea(e.target.value)} /></label>
        <label>Project goal<textarea className="field" rows={3} value={goal} onChange={e => setGoal(e.target.value)} /></label>
        <button className="primary" disabled={!name.trim() || !idea.trim() || !goal.trim() || (!changed && blueprint.goalConfirmed)}
          onClick={() => save({ action: "brief", revision, payload: { name, idea, goal, confirmGoal: true } })}>
          {blueprint.goalConfirmed && !changed ? "Goal confirmed" : "Save and confirm goal"}
        </button>
      </fieldset>
      <h2 className="text-2xl font-semibold">Clarifying questions</h2>
      {blueprint.questions.length ? (
        <p>Answer each question or defer it to leave it open.</p>
      ) : (
        <div className="space-y-3">
          <p>No questions yet. You can add sample questions without sending project content to an AI provider.</p>
          <button className="primary" disabled={busy || changed || !blueprint.goalConfirmed}
            onClick={() => save({ action: "sampleQuestions", revision, payload: {} })}>Add sample questions</button>
        </div>
      )}
      {blueprint.questions.map(q => {
        const answer = answers[q.id] ?? q.answer ?? "";
        return (
          <fieldset disabled={busy} key={q.id} className="panel space-y-4">
            <p className="eyebrow">{q.state === "deferred" ? "Open question" : q.state}</p>
            <label>{q.text}<textarea rows={2} className="field" value={answer}
              onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })} /></label>
            <div className="flex gap-5">
              <button className="primary" disabled={!answer.trim()} onClick={() =>
                save({ action: "answer", revision, payload: { id: q.id, state: "answered", answer } })}>Save answer</button>
              <button className="secondary" onClick={() => {
                if (answer && !window.confirm("Clear this answer and leave the question open?")) return;
                void save({ action: "answer", revision, payload: { id: q.id, state: "deferred", answer: null } });
              }}>Defer</button>
            </div>
          </fieldset>
        );
      })}
      <details className="panel">
        <summary className="cursor-pointer font-semibold">Saved inputs for requirements generation</summary>
        <pre className="mt-4 text-sm whitespace-pre-wrap wrap-anywhere">{JSON.stringify(requirementInputs(blueprint), null, 2)}</pre>
      </details>
      {blueprint.goalConfirmed && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-700">Review your requirements again after changing the brief.</p>
          <div className="flex flex-wrap gap-3">
            {!dirty && <a className="secondary" href={`/projects/${project.id}/generate`}>Generate drafts</a>}
            <a className="primary" href={`/projects/${project.id}/requirements`}>Review requirements</a>
          </div>
        </div>
      )}
    </div>
  );
}
