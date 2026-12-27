"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { request, useResource } from "../../../client";
import { documentNames, type DocumentName, type ExportItem } from "@/modules/exports/items";

type ExportTarget = { item: ExportItem; digest: string };
type Manifest = {
  revision: number;
  items: ExportTarget[];
  blockers: { stage: string; message: string }[];
};
type Preview = {
  revision: number;
  item: DocumentName;
  digest: string;
  text: string;
};

export default function ExportsPage() {
  const { id } = useParams<{ id: string }>();
  return <Exports key={id} id={id} />;
}

function Exports({ id }: { id: string }) {
  const projectUrl = `/projects/${encodeURIComponent(id)}`;
  const api = `/api${projectUrl}`;
  const { data: manifest, error } = useResource<Manifest>(`${api}/exports`);
  const [selected, setSelected] = useState<DocumentName>("AGENTS.md");
  const [preview, setPreview] = useState<Preview>();
  const [previewError, setPreviewError] = useState("");
  const [downloading, setDownloading] = useState<ExportItem>();
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    request<Preview>(`${api}/preview?item=${encodeURIComponent(selected)}`).then(value => {
      if (active) setPreview(value);
    }).catch(error => {
      if (active) setPreviewError(error.message);
    });
    return () => { active = false; };
  }, [api, selected]);

  if (!manifest) return <p role="status">{error || "Loading exports…"}</p>;

  const visible = preview?.item === selected ? preview : undefined;
  const target = manifest.items.find(item => item.item === selected);
  const stale = !!visible && (visible.revision !== manifest.revision || visible.digest !== target?.digest);
  const zip = manifest.items.find(item => item.item === "ZIP");
  const blocked = manifest.blockers.length > 0;

  async function download(target: ExportTarget, revision: number) {
    setDownloading(target.item);
    setMessage("");
    try {
      const response = await fetch(`${api}/download`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...target, revision }),
      });
      if (!response.ok) {
        const failure = await response.json();
        throw new Error(failure.error?.message ?? "Download failed.");
      }
      const link = document.createElement("a");
      const url = URL.createObjectURL(await response.blob());
      link.href = url;
      link.download = target.item === "ZIP" ? "DevBlueprint.zip" : target.item;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage(`Download started for ${link.download}.`);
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
      <p role="status">{downloading ? "Preparing download…" : message}</p>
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
