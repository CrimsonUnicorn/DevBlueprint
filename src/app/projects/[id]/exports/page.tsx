"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { request, useResource } from "../../../client";
import ResourceFeedback from "../../../resource-feedback";
import {
  documentNames, type DocumentName, type ExportConfirmation, type ExportItem,
  type ExportStatus, type ExportTarget,
} from "@/modules/exports/items";

type Manifest = {
  revision: number;
  items: ExportStatus[];
  blockers: { stage: string; message: string }[];
};
type Preview = {
  revision: number;
  item: DocumentName;
  digest: string;
  text: string;
};

const freshnessLabels = { never: "Never exported", current: "Current", outdated: "Outdated" } as const;

export default function ExportsPage() {
  const { id } = useParams<{ id: string }>();
  return <Exports key={id} id={id} />;
}

function Exports({ id }: { id: string }) {
  const projectUrl = `/projects/${encodeURIComponent(id)}`;
  const api = `/api${projectUrl}`;
  const { data: manifest, error, retry } = useResource<Manifest>(`${api}/exports`);
  const [selected, setSelected] = useState<DocumentName>("AGENTS.md");
  const [preview, setPreview] = useState<Preview>();
  const [previewError, setPreviewError] = useState("");
  const [downloading, setDownloading] = useState<ExportItem>();
  const [message, setMessage] = useState("");
  const [confirmed, setConfirmed] = useState<ExportStatus[]>();
  const [pendingConfirmation, setPendingConfirmation] = useState<ExportConfirmation>();

  useEffect(() => {
    let active = true;
    request<Preview>(`${api}/preview?item=${encodeURIComponent(selected)}`).then(value => {
      if (active) setPreview(value);
    }).catch(error => {
      if (active) setPreviewError(error.message);
    });
    return () => { active = false; };
  }, [api, selected]);

  if (!manifest) return <ResourceFeedback loading="Loading exports…" error={error} retry={retry} />;

  const visible = preview?.item === selected ? preview : undefined;
  const items = confirmed ?? manifest.items;
  const target = items.find(item => item.item === selected);
  const stale = !!visible && (visible.revision !== manifest.revision || visible.digest !== target?.digest);
  const zip = items.find(item => item.item === "ZIP");
  const blocked = manifest.blockers.length > 0;

  async function confirm(confirmation: ExportConfirmation) {
    try {
      const result = await request<{ exports: ExportStatus[] }>(
        `${api}/confirm-export`, "POST", confirmation,
      );
      setConfirmed(result.exports);
      setPendingConfirmation(undefined);
      setMessage("Download started and export recorded.");
    } catch (error) {
      setPendingConfirmation(confirmation);
      const reason = error instanceof Error ? error.message : "Try confirming again.";
      setMessage(`Download started, but receipt confirmation failed. ${reason}`);
    }
  }

  async function download(target: ExportTarget, revision: number) {
    setDownloading(target.item);
    setMessage("");
    setPendingConfirmation(undefined);
    try {
      const response = await fetch(`${api}/download`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item: target.item, digest: target.digest, revision }),
      });
      if (!response.ok) {
        const failure = await response.json();
        throw new Error(failure.error?.message ?? "Download failed.");
      }
      if (response.headers.get("X-Export-Item") !== target.item
        || response.headers.get("X-Export-Revision") !== String(revision)
        || response.headers.get("X-Export-Digest") !== target.digest)
        throw new Error("The download response changed. Refresh exports and try again.");
      const link = document.createElement("a");
      const url = URL.createObjectURL(await response.blob());
      link.href = url;
      link.download = target.item === "ZIP" ? "DevBlueprint.zip" : target.item;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      await confirm({ item: target.item, digest: target.digest, revision });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Download failed.");
    } finally { setDownloading(undefined); }
  }

  return (
    <div className="space-y-6">
      <a className="secondary" href={`${projectUrl}/tasks`}>← Tasks</a>
      <h1 className="text-4xl font-semibold tracking-tight">Exports</h1>
      {blocked && <section className="panel space-y-2">
        <h2 className="font-semibold">Export blocked</h2>
        <ul className="list-disc pl-5">
          {manifest.blockers.map(({ stage, message }) => <li key={message}>
            <a className="underline" href={`${projectUrl}/${stage}`}>{message}</a>
          </li>)}
        </ul>
      </section>}
      <div className="flex flex-wrap items-center gap-3">
        <button className="primary" disabled={!zip || blocked || stale || !!downloading}
          onClick={() => zip && download(zip, manifest.revision)}>Download ZIP</button>
        <button className="secondary" disabled={!!downloading} onClick={() => location.reload()}>Refresh exports</button>
      </div>
      <p className="text-sm">Freshness compares the saved workspace with the last recorded download. The workspace cannot inspect your local copies or detect local edits.</p>
      <dl className="panel grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {items.map(({ item, freshness }) => <div key={item} className="flex flex-wrap justify-between gap-2">
          <dt>{item === "ZIP" ? "DevBlueprint.zip" : item}</dt>
          <dd>{freshnessLabels[freshness]}</dd>
        </div>)}
      </dl>
      <p role="status">{downloading ? "Preparing export…" : message}</p>
      {pendingConfirmation && <button className="secondary" disabled={!!downloading} onClick={async () => {
        setDownloading(pendingConfirmation.item);
        try { await confirm(pendingConfirmation); }
        finally { setDownloading(undefined); }
      }}>Retry confirmation</button>}
      <section className="panel space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <label>Document
            <select className="field" value={selected} onChange={event => {
              setPreview(undefined);
              setPreviewError("");
              setSelected(event.target.value as DocumentName);
            }}>
              {documentNames.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <button className="secondary" disabled={!visible || stale || blocked || !!downloading}
            onClick={() => visible && download({ item: visible.item, digest: visible.digest }, visible.revision)}>
            Download {selected}
          </button>
        </div>
        {stale && <p>The project changed. Refresh exports to continue.</p>}
        {blocked && <p>Incomplete preview</p>}
        {visible ? <pre className="overflow-x-auto whitespace-pre-wrap break-words text-sm">{visible.text}</pre>
          : <p>{previewError || "Loading preview…"}</p>}
      </section>
    </div>
  );
}
