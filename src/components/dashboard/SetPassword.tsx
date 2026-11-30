"use client";

import Image from "next/image";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button, Input, Label } from "@/components/ui";
import { Backdrop } from "@/components/ui/Backdrop";

/** First sign-in on an account Apex created: the family must replace the shared starter password. */
export function SetPassword({ name, onDone }: { name: string; onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setErr("Use at least 8 characters.");
    if (pw !== confirm) return setErr("Passwords don't match.");
    setBusy(true);
    setErr(null);
    const { error } = await createClient().auth.updateUser({ password: pw, data: { must_change_password: false } });
    setBusy(false);
    if (error) return setErr(error.message.includes("different") ? "Choose a different password than the one Apex gave you." : error.message);
    onDone();
  }

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-12">
      <Backdrop light="center" mark={false} />
      <div className="relative w-full max-w-[26rem]">
        <div className="mb-8 flex justify-center">
          <Image src="/logos/decal-nav.f4a2ad.png" alt="Apex Academy" width={639} height={312} className="h-14 w-auto" />
        </div>
        <form onSubmit={save} className="relative rounded-apex border border-line-strong/70 bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_70%)] p-6 shadow-panel sm:p-8">
          <span aria-hidden className="slant absolute -top-px left-7 h-[3px] w-16 bg-apex shadow-glow-sm" />
          <h1 className="text-h2 font-extrabold uppercase">Welcome{name ? "," : ""} <span className="accent-text">{name || "To Apex"}</span></h1>
          <p className="mt-2 text-body-sm text-fg-muted">Your Apex account is ready. Before you start, set your own password. The one we sent you is only for your first sign-in.</p>
          <div className="mt-6 space-y-4">
            <div>
              <Label htmlFor="np">New Password</Label>
              <Input id="np" type="password" autoComplete="new-password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(null); }} autoFocus />
            </div>
            <div>
              <Label htmlFor="cp">Confirm Password</Label>
              <Input id="cp" type="password" autoComplete="new-password" value={confirm} onChange={(e) => { setConfirm(e.target.value); setErr(null); }} />
            </div>
            {err && <p role="alert" className="text-body-sm text-red-300">{err}</p>}
            <Button type="submit" size="lg" fullWidth disabled={busy} loading={busy}>{busy ? "Saving..." : "Set Password & Continue"}</Button>
          </div>
        </form>
      </div>
    </main>
  );
}
