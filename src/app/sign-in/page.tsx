"use client";

import { useState } from "react";
import { request } from "../client";

export default function SignIn() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5">
      <form method="post" className="panel space-y-6" onSubmit={async event => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setBusy(true);
        setMessage("");
        try {
          await request("/api/session", "POST", Object.fromEntries(form));
          location.replace("/projects");
        } catch (error) {
          setMessage(error instanceof Error ? error.message : "Please try again.");
          setBusy(false);
        }
      }}>
        <p className="eyebrow">DevBlueprint / Private pilot</p>
        <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
        <label>Email<input className="field" type="email" name="email" autoComplete="username" required /></label>
        <label>Password<input className="field" type="password" name="password" autoComplete="current-password" required /></label>
        <button className="primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <p className="feedback" role="alert">{message}</p>
      </form>
    </main>
  );
}
