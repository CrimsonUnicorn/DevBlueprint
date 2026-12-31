"use client";

import { useState } from "react";
import { connectorRequest, connectorUrl, modelStorage, pairingStorage, type Connection } from "@/modules/generation/connections";
import { useResource } from "../../../client";
import ResourceFeedback from "../../../resource-feedback";

export default function ConnectionsPage({ enabled }: { enabled: boolean }) {
  const { data, error, retry } = useResource<{ signedIn: true }>("/api/session");
  if (!data) return <ResourceFeedback loading="Opening connections…" error={error} retry={retry} />;
  return enabled ? <ConnectionForm /> : <p>Personal AI connections are disabled.</p>;
}

function ConnectionForm() {
  const [code, setCode] = useState("");
  const [connections, setConnections] = useState<Connection[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function pair(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    sessionStorage.setItem(pairingStorage, code.trim());
    try {
      const result = await connectorRequest<{ connections: Connection[] }>("/status", {});
      if (!result.connections.length) throw new Error("Connect a provider on the local page first.");
      setConnections(result.connections);
      setCode("");
      setMessage("Connected. Choose a personal model on the generation screen.");
    } catch (error) {
      sessionStorage.removeItem(pairingStorage);
      sessionStorage.removeItem(modelStorage);
      setMessage((error as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-semibold">Connect AI</h1>
      <p>App-managed Gemini is the default. A personal connection uses your provider account and quota.</p>
      <section className="panel space-y-4">
        <p>Start the local connector from your DevBlueprint checkout.</p>
        <pre className="overflow-x-auto">npm run ai:connect</pre>
        <a href={connectorUrl} target="_blank" rel="noopener noreferrer" className="secondary">Open local key setup</a>
        <p>Your key stays in the connector’s memory until you disconnect or stop it.</p>
        <form className="space-y-3" onSubmit={pair}>
          <label>Pairing code<input className="field" value={code} type="password" autoComplete="off"
            onChange={event => setCode(event.target.value)} required /></label>
          <button className="primary" disabled={busy}>Pair this tab</button>
        </form>
        {connections.length > 0 && <label>Model for this tab
          <select className="field" defaultValue={sessionStorage.getItem(modelStorage) ?? ""} onChange={event => {
            if (event.target.value) sessionStorage.setItem(modelStorage, event.target.value);
            else sessionStorage.removeItem(modelStorage);
          }}>
            <option value="">App-managed Gemini (default)</option>
            {connections.flatMap(connection => connection.models.map(model => (
              <option key={`${connection.id}:${model}`} value={`${connection.id}:${model}`}>
                {connection.provider} · {model}
              </option>
            )))}
          </select>
        </label>}
        <button className="secondary" disabled={busy} onClick={async () => {
          try {
            await connectorRequest("/disconnect", {});
            setMessage("Disconnected. Personal keys cleared.");
          } catch (error) {
            setMessage((error as Error).message + " Stop the connector to clear any remaining keys.");
          } finally {
            sessionStorage.removeItem(pairingStorage);
          sessionStorage.removeItem(modelStorage);
            setConnections([]);
          }
        }}>Disconnect</button>
        <p role="status">{message}</p>
      </section>
    </div>
  );
}
