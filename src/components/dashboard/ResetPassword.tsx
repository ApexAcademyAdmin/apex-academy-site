"use client";

import { useState } from "react";

/** Staff: reset a family's password to a temporary one and show it to pass along. */
export function ResetPassword({ userId, name }: { userId: string | null | undefined; name: string }) {
  const [busy, setBusy] = useState(false);
  const [temp, setTemp] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  if (!userId) return null;

  async function reset() {
    if (!window.confirm(`Reset the password for ${name}'s account? Their current password stops working right away.`)) return;
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/staff/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId }) });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setErr(j.error || "Couldn't reset the password.");
    setTemp(j.password);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {temp ? (
        <>
          <span className="font-display text-micro font-bold uppercase text-fg-subtle">Temporary password</span>
          <code className="rounded-apex border border-apex/50 bg-apex/[0.08] px-2.5 py-1 font-mono text-body-sm text-apex">{temp}</code>
          <button type="button" onClick={() => { navigator.clipboard?.writeText(temp); setCopied(true); }} className="cursor-pointer border-none bg-transparent font-display text-micro font-bold uppercase text-fg-subtle hover:text-apex">{copied ? "Copied" : "Copy"}</button>
          <span className="text-micro text-fg-subtle">They&apos;ll choose a new password when they sign in.</span>
        </>
      ) : (
        <button type="button" onClick={reset} disabled={busy} className="min-h-8 cursor-pointer rounded-apex border border-line-strong bg-transparent px-3 font-display text-micro font-bold uppercase text-fg-muted hover:border-apex hover:text-apex disabled:opacity-60">
          {busy ? "Resetting..." : "Reset Password"}
        </button>
      )}
      {err && <span role="alert" className="text-body-sm text-red-300">{err}</span>}
    </div>
  );
}
