"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { request } from "./client";

const actions = {
  "sign-up": {
    title: "Sign up", button: "Create account", busy: "Creating account…",
    success: "Check your email for a confirmation link. If you already have an account, sign in or reset your password.",
  },
  "resend-confirmation": {
    title: "Resend confirmation", button: "Send confirmation email", busy: "Requesting email…",
    success: "If this address has an unconfirmed account, a confirmation link will be sent.",
  },
  "confirm-email": {
    title: "Confirm your email", button: "Confirm email", busy: "Confirming email…",
  },
  "forgot-password": {
    title: "Forgot password", button: "Send reset link", busy: "Requesting reset link…",
    success: "If an account exists for this email, a password reset link will be sent.",
  },
  "confirm-recovery": {
    title: "Reset password", button: "Continue to password reset", busy: "Verifying link…",
  },
  "reset-password": {
    title: "Reset password", button: "Save new password", busy: "Saving password…",
    success: "Your password was updated. Sign in with your new password.",
  },
} as const;

type Action = keyof typeof actions;
type RecoveryAccount = { id: string; email: string };

function subscribeToHash(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

function readToken() {
  return new URLSearchParams(window.location.hash.slice(1)).get("token_hash") ?? "";
}

export function AccountForm({ page, account = null }: {
  page: "sign-up" | "resend-confirmation" | "forgot-password" | "reset-password";
  account?: RecoveryAccount | null;
}) {
  const tokenHash = useSyncExternalStore(subscribeToHash, readToken, () => "");
  const action: Action = tokenHash && page === "sign-up" ? "confirm-email"
    : tokenHash && page === "reset-password" ? "confirm-recovery" : page;
  return <Form key={action} action={action} tokenHash={tokenHash} account={account} />;
}

function Form({ action, tokenHash, account }: {
  action: Action; tokenHash: string; account: RecoveryAccount | null;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const copy = actions[action];
  const emailField = action === "sign-up" || action === "forgot-password" || action === "resend-confirmation";
  const passwordFields = action === "sign-up" || action === "reset-password";
  const needsResetLink = action === "reset-password" && !account;
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-8">
      <div className="panel space-y-6">
        <p className="eyebrow">DevBlueprint</p>
        <h1 className="text-3xl font-semibold tracking-tight">{copy.title}</h1>
        {needsResetLink ? <p>Open the link from your password reset email to choose a new password.</p>
          : done ? <p role="status">{"success" in copy && copy.success}</p>
            : <form method="post" className="space-y-5" onSubmit={async event => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const password = form.get("password");
              if (passwordFields && password !== form.get("confirmPassword")) {
                setError("The passwords do not match.");
                return;
              }
              setError("");
              setBusy(true);
              try {
                const result = await request<{ signedIn?: boolean }>("/api/auth", "POST", {
                  action,
                  ...(emailField ? { email: form.get("email") } : {}),
                  ...(passwordFields ? { password } : {}),
                  ...(action === "reset-password" ? { userId: account?.id } : {}),
                  ...(action === "confirm-email" || action === "confirm-recovery" ? { tokenHash } : {}),
                });
                if (result.signedIn || action === "confirm-email") {
                  location.replace("/projects");
                  return;
                }
                if (action === "confirm-recovery") {
                  history.replaceState(null, "", "/reset-password");
                  location.reload();
                  return;
                }
                setDone(true);
              } catch (error) {
                setError(error instanceof Error ? error.message : "Please try again.");
              } finally {
                setBusy(false);
              }
            }}>
              {emailField && <label>Email<input className="field" type="email" name="email"
                autoComplete="email" maxLength={254} required /></label>}
              {action === "reset-password" && account && <p className="text-sm wrap-anywhere">Account: {account.email}</p>}
              {passwordFields && <>
                <label>{action === "reset-password" ? "New password" : "Password"}
                  <input className="field" type="password" name="password" aria-describedby="password-hint"
                    autoComplete="new-password" minLength={8} maxLength={72} required />
                </label>
                <p className="text-sm text-slate-600" id="password-hint">Use at least 8 characters.</p>
                <label>Confirm password<input className="field" type="password" name="confirmPassword"
                  autoComplete="new-password" minLength={8} maxLength={72} required /></label>
              </>}
              <button className="primary w-full" disabled={busy}>{busy ? copy.busy : copy.button}</button>
              <p role="alert" className="feedback">{error}</p>
            </form>}
        <nav aria-label="Account options" className="flex flex-wrap gap-4">
          <Link className="secondary" href="/sign-in">Back to sign in</Link>
          {(action === "sign-up" || action === "confirm-email") &&
            <Link className="secondary" href="/sign-up?resend=1">Resend confirmation</Link>}
          {(action === "confirm-recovery" || action === "reset-password" && !done) &&
            <Link className="secondary" href="/forgot-password">Request a new reset link</Link>}
        </nav>
      </div>
    </main>
  );
}
