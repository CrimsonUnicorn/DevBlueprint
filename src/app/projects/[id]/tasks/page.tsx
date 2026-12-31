"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { request, useResource } from "../../../client";
import ResourceFeedback from "../../../resource-feedback";
import { architectureInputs } from "@/modules/blueprint/requirements";
import type { Blueprint } from "@/modules/blueprint/schema";
import {
  canReviewTasks, reviewTaskList, taskList, type TaskChange, type Work,
} from "@/modules/blueprint/tasks";
import { previewTasks } from "@/modules/exports/tasks";

type Snapshot = { project: { id: string; revision: number }; blueprint: Blueprint };
type Status = Blueprint["tasks"][number]["status"];
type Edit = { id: string | null; work: Work; checks: string };
type Action = TaskChange extends infer Change
  ? Change extends TaskChange ? Omit<Change, "revision"> : never
  : never;

const statusLabels: Record<Status, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done (self-reported)",
};

const emptyWork: Work = { title: "", checks: [], requirementIds: [], prerequisiteIds: [] };

function LinkPicker({ label, options, selected, onChange }: {
  label: string; options: { id: string; text: string }[]; selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const unavailable = [...new Set(selected)].filter(id => !options.some(option => option.id === id));
  return (
    <fieldset className="space-y-2">
      <legend className="font-semibold">{label}</legend>
      {[...options, ...unavailable.map(id => ({ id, text: `Unavailable link ${id}` }))].map(option => (
        <label key={option.id} className="flex items-start gap-2 break-all">
          <input type="checkbox" className="mt-1" checked={selected.includes(option.id)}
            onChange={event => onChange(event.target.checked
              ? [...selected, option.id] : selected.filter(id => id !== option.id))} />
          {option.text}
        </label>
      ))}
      {!options.length && !unavailable.length && <p>None available.</p>}
    </fieldset>
  );
}

export default function TasksPage() {
  const { id } = useParams<{ id: string }>();
  return <LoadTasks key={id} url={`/api/projects/${encodeURIComponent(id)}`} />;
}

function LoadTasks({ url }: { url: string }) {
  const { data, error, retry } = useResource<Snapshot>(url);
  if (!data) return <ResourceFeedback loading="Loading tasks…" error={error} retry={retry} />;
  return <TaskEditor initial={data} url={url} />;
}

function TaskEditor({ initial, url }: { initial: Snapshot; url: string }) {
  const [saved, setSaved] = useState(initial);
  const [edit, setEdit] = useState<Edit | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const { project, blueprint } = saved;
  const requirements = architectureInputs(blueprint);
  const proposed = taskList(blueprint, true);
  const review = reviewTaskList(proposed, requirements.map(requirement => requirement.id));
  const ready = canReviewTasks(blueprint);
  const preview = previewTasks(blueprint);
  const reconfirm = blueprint.review.tasksRequired && blueprint.tasks.length > 0
    && blueprint.tasks.every(task => task.approved && !task.draft);

  useEffect(() => {
    if (!edit) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [edit]);

  async function save(action: Action, confirmation: string) {
    setBusy(true);
    setMessage("");
    try {
      setSaved(await request<Snapshot>(url, "PATCH", { ...action, revision: project.revision }));
      setEdit(null);
      setMessage(confirmation);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed. Please try again.");
    } finally { setBusy(false); }
  }

  function editForm(current: Edit) {
    const { work } = current;
    return (
      <form className="space-y-4" onSubmit={event => {
        event.preventDefault();
        const checks = current.checks.split("\n").map(line => line.trim()).filter(Boolean);
        void save({ action: "draft", payload: { kind: "task", id: current.id, value: { ...work, checks } } }, "Task draft saved");
      }}>
        <fieldset disabled={busy} className="space-y-4">
          <label className="block">Task title
            <input className="field" value={work.title}
              onChange={event => setEdit({ ...current, work: { ...work, title: event.target.value } })} />
          </label>
          <LinkPicker label="Linked requirements" options={requirements} selected={work.requirementIds}
            onChange={requirementIds => setEdit({ ...current, work: { ...work, requirementIds } })} />
          <LinkPicker label="Prerequisites"
            options={proposed.filter(item => item.id !== current.id).map(item => ({
              id: item.id, text: `${item.value.title || "Untitled task"} (${item.id})`,
            }))}
            selected={work.prerequisiteIds}
            onChange={prerequisiteIds => setEdit({ ...current, work: { ...work, prerequisiteIds } })} />
          <label className="block">Acceptance checks (one per line)
            <textarea className="field" rows={3} value={current.checks}
              onChange={event => setEdit({ ...current, checks: event.target.value })} />
          </label>
          <div className="flex flex-wrap gap-3">
            <button className="primary">Save task draft</button>
            <button type="button" className="secondary" onClick={() => setEdit(null)}>Cancel edit</button>
          </div>
        </fieldset>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <a className="secondary" href={`/projects/${project.id}/architecture`}>← Architecture</a>
      <h1 className="text-4xl font-semibold tracking-tight">Tasks</h1>
      <p role="status" className="sticky top-2 z-10 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white">
        {busy ? "Saving…" : message || (preview.incomplete ? "Review required" : "Task list approved")}
        {edit && !busy && " · Unsaved task draft"}
      </p>
      {!ready && <p>Confirm the goal, accept requirements and approve the architecture before approving tasks.</p>}
      <div className="panel space-y-3">
        <h2 className="text-xl font-semibold">Review task list</h2>
        <p>Requirements covered by the proposed list: {requirements.length - review.uncovered.length} of {requirements.length}.</p>
        <ul className="list-disc pl-5 break-words">
          {review.issues.filter(issue => !issue.id).map(issue => <li key={issue.message}>{issue.message}</li>)}
        </ul>
        <button className="primary" disabled={!ready || review.issues.length > 0 || busy || !!edit}
          onClick={() => save({ action: "approveTasks", payload: {} }, reconfirm ? "Task list reconfirmed" : "Task list approved")}>
          {reconfirm ? "Reconfirm task list" : "Approve task list"}
        </button>
      </div>
      {blueprint.tasks.map(task => {
        const value = task.draft ?? task.approved;
        if (!value) return null;
        const issues = review.issues.filter(issue => issue.id === task.id);
        return (
          <article key={task.id} className="panel space-y-3 break-words">
            <h2 className="text-xl font-semibold">{value.title || "Untitled task"}</h2>
            <p className="text-sm">{task.id} · {task.draft ? "Draft" : "Approved"}</p>
            {issues.length > 0 && <ul className="list-disc pl-5">
              {issues.map(issue => <li key={issue.message}>{issue.message}</li>)}
            </ul>}
            {edit?.id === task.id ? editForm(edit) : <>
              <p>Requirements: {value.requirementIds.join(", ") || "None"}</p>
              <p>Prerequisites: {value.prerequisiteIds.join(", ") || "None"}</p>
              <ul className="list-disc whitespace-pre-wrap pl-5">
                {value.checks.map((check, index) => <li key={index}>{check}</li>)}
              </ul>
              <div className="flex flex-wrap items-end gap-3">
                <button className="secondary" disabled={busy || !!edit}
                  onClick={() => setEdit({ id: task.id, work: value, checks: value.checks.join("\n") })}>Edit task</button>
                {task.draft && <button className="secondary" disabled={busy || !!edit}
                  onClick={() => save({ action: "discard", payload: { kind: "task", id: task.id } }, "Task draft rejected")}>
                  Reject task draft
                </button>}
                {task.approved && <>
                  <label>Status
                    <select className="field" disabled={busy || !!edit} value={task.status}
                      onChange={event => save({
                        action: "status", payload: { id: task.id, status: event.target.value as Status },
                      }, "Task status saved")}>
                      {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                  </label>
                  <button className="secondary" disabled={busy || !!edit} onClick={() => {
                    if (window.confirm("Retire this task and remove its progress?")) {
                      void save({ action: "retire", payload: { kind: "task", id: task.id } }, "Task retired");
                    }
                  }}>Retire task</button>
                </>}
              </div>
            </>}
          </article>
        );
      })}
      {edit?.id === null ? <section className="panel">{editForm(edit)}</section>
        : <button className="secondary" disabled={!blueprint.architecture.approved || busy || !!edit || blueprint.tasks.length >= 50}
          onClick={() => setEdit({ id: null, work: emptyWork, checks: "" })}>Add task</button>}
      <section className="panel space-y-3">
        <h2 className="text-xl font-semibold">TASKS.md preview</h2>
        {preview.incomplete ? <>
          <p className="font-semibold">Export blocked</p>
          <ul className="list-disc pl-5">
            {preview.blockers.map(({ stage, message }) => <li key={message}>
              {stage === "tasks" ? message
                : <a className="underline" href={`/projects/${project.id}/${stage}`}>{message}</a>}
            </li>)}
          </ul>
        </> : <p>Ready for export</p>}
        <pre className="overflow-x-auto whitespace-pre-wrap break-words text-sm">{preview.text}</pre>
        <a className="secondary" href={`/projects/${project.id}/exports`}>View exports →</a>
      </section>
    </div>
  );
}
