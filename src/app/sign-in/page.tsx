"use client";

import Link from "next/link";
import { useState } from "react";
import { request } from "../client";
import { workspaceDestination } from "./destination";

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
          location.replace(workspaceDestination(new URLSearchParams(location.search).get("next")));
        } catch (error) {
          setMessage(error instanceof Error ? error.message : "Please try again.");
          setBusy(false);
        }
      }}>
        <p className="eyebrow">DevBlueprint</p>
        <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-sm text-slate-700">Use your pilot account, or sign up if registration is open.</p>
        <label>Email<input className="field" type="email" name="email" autoComplete="username" required /></label>
        <label>Password<input className="field" type="password" name="password" autoComplete="current-password" required /></label>
        <button className="primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <p className="feedback" role="alert">{message}</p>
        <nav aria-label="Account options" className="flex flex-wrap gap-4">
          <Link className="secondary" href="/sign-up">Sign up</Link>
          <Link className="secondary" href="/forgot-password">Forgot password?</Link>
        </nav>
      </form>
    </main>
  );
}
