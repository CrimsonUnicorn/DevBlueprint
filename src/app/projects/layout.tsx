"use client";

import { useState } from "react";
import { request } from "../client";

export default function Workspace({ children }: { children: React.ReactNode }) {
  const [error, setError] = useState("");
  return (
    <main className="mx-auto max-w-4xl px-5 pb-20">
      <header className="mb-10 flex items-center justify-between border-b border-slate-300 py-6">
        <a className="font-semibold text-blue-800" href="/projects">DevBlueprint / Projects</a>
        <button className="secondary" onClick={async () => {
          try {
            await request("/api/session", "DELETE", {});
            location.replace("/sign-in");
          } catch { setError("Could not sign out. Please try again."); }
        }}>Sign out</button>
      </header>
      {error && <p role="alert">{error}</p>}
      {children}
    </main>
  );
}
