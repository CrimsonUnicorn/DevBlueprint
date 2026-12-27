"use client";

import { useState } from "react";
import { modelStorage, pairingStorage } from "@/modules/generation/connections";
import { request } from "../client";

export default function Workspace({ children, connectionsEnabled }: { children: React.ReactNode; connectionsEnabled: boolean }) {
  const [error, setError] = useState("");
  return (
    <main className="mx-auto max-w-4xl px-5 pb-20">
      <header className="mb-10 flex items-center justify-between border-b border-slate-300 py-6">
        <a className="font-semibold text-blue-800" href="/projects">DevBlueprint / Projects</a>
        <div className="flex gap-4">{connectionsEnabled && <a className="secondary" href="/projects/settings/connections">Connect AI</a>}
        <button className="secondary" onClick={async () => {
          try {
            await request("/api/session", "DELETE", {});
            sessionStorage.removeItem(pairingStorage);
            sessionStorage.removeItem(modelStorage);
            location.replace("/sign-in");
          } catch { setError("Could not sign out. Please try again."); }
        }}>Sign out</button></div>
      </header>
      {error && <p role="alert">{error}</p>}
      {children}
    </main>
  );
}
