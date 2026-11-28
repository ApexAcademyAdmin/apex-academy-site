"use client";

import { LIVE_ENABLED } from "@/lib/constants";
import { useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Button, Input, Label } from "@/components/ui";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit() {
    if (!email || !password) { setError("Please fill in all fields."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }

    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
  }

  async function handleGoogle() {
    setError("");
    const supabase = createClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (oauthError) setError(oauthError.message);
  }

  if (success) {
    return (
      <main className="flex min-h-svh items-center justify-center px-4 pb-section pt-[calc(var(--spacing-nav)+2.5rem)]">
        <div role="status" className="rise mx-auto max-w-sm text-center">
          <div className="relative mx-auto mb-6 flex size-14 items-center justify-center">
            <span aria-hidden className="slant absolute inset-0 rounded-apex border border-apex/50 bg-apex/[0.08] shadow-glow-sm" />
            <svg className="relative size-6 text-apex" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          </div>
          <h2 className="text-h2 font-extrabold uppercase">Check Your <span className="accent-text">Email</span></h2>
          <p className="mt-3 text-body-sm text-fg-muted">
            We sent a confirmation link to <span className="font-semibold text-fg">{email}</span>. Click the link to activate your account.
          </p>
          <div className="mt-8">
            <Button href="/signin" variant="outline">Back to Sign In</Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-svh grid-cols-1 lg:grid-cols-2">
      {/* LEFT: Brand panel */}
      <div className="relative hidden overflow-hidden border-r border-line bg-surface lg:flex lg:items-center lg:pt-(--spacing-nav)">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_25%_35%,rgb(23_252_19/0.08),transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.025)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.025)_1px,transparent_1px)] bg-[length:64px_64px]" />
        <div aria-hidden className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2">
          <Image src="/logos/apex-a-mark.png" alt="" width={520} height={520} className="object-contain opacity-[0.04]" />
        </div>

        <div className="relative z-10 w-full max-w-[calc(40rem+var(--spacing-gutter-lg))] py-section pl-[max(var(--spacing-gutter-lg),calc((100vw-var(--container-page))/2))] pr-(--spacing-gutter-lg)">
          <Image src="/logos/decal-lg.png" alt="Apex Academy" width={200} height={80} className="mb-10 h-16 w-auto object-contain" />
          <h1 className="rise text-h1 font-extrabold uppercase">
            Join The <span className="accent-text">Movement</span>
          </h1>
          <p className="mt-5 max-w-[44ch] text-body-lg text-fg-muted">
            {LIVE_ENABLED
              ? "Create your account to access Apex Live, team pages, player profiles, and the full Apex Academy ecosystem."
              : "Create your account to access team pages, player profiles, and the full Apex Academy ecosystem."}
          </p>
          <span aria-hidden className="slant mt-8 block h-1 w-12 bg-apex" />
        </div>

        <p className="absolute bottom-8 left-[max(var(--spacing-gutter-lg),calc((100vw-var(--container-page))/2))] font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Boston, Massachusetts</p>
      </div>

      {/* RIGHT: Form */}
      <div className="flex items-center justify-center bg-ink px-4 pb-section pt-[calc(var(--spacing-nav)+2.5rem)] sm:px-6 lg:px-(--spacing-gutter-lg)">
        <div className="rise w-full max-w-[26rem]">
          <div className="mb-8 flex justify-center lg:hidden">
            <Image src="/logos/decal-sm.png" alt="Apex Academy" width={160} height={60} className="h-14 w-auto object-contain" />
          </div>

          <div className="rounded-apex border border-line bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_70%)] p-6 shadow-card sm:p-8">
            <h2 className="text-h2 font-extrabold uppercase">Create <span className="accent-text">Account</span></h2>
            <p className="mt-2 text-body-sm text-fg-subtle">Join the Apex Academy ecosystem.</p>

            <div className="mt-8 space-y-5">
              {/* Email */}
              <div>
                <Label htmlFor="signup-email" required>Email{" "}</Label>
                <Input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  placeholder="you@email.com"
                  aria-invalid={error ? true : undefined}
                  autoFocus
                />
              </div>

              {/* Password */}
              <div>
                <Label htmlFor="signup-password" required>Password{" "}</Label>
                <div className="relative">
                  <Input
                    id="signup-password"
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    placeholder="Min. 6 characters"
                    aria-invalid={error ? true : undefined}
                    className="!pr-20"
                  />
                  <button onClick={() => setShowPw(!showPw)} className="absolute inset-y-0 right-0 flex min-w-16 cursor-pointer items-center justify-center border-none bg-transparent px-4 font-display text-micro font-bold uppercase text-fg-subtle transition-colors duration-(--dur-fast) hover:text-fg">
                    {showPw ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <Label htmlFor="signup-confirm" required>Confirm Password{" "}</Label>
                <Input
                  id="signup-confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => { setConfirm(e.target.value); setError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  aria-invalid={error ? true : undefined}
                />
              </div>

              {error && (
                <div role="alert" className="flex items-start gap-3 rounded-apex border border-red-500/40 bg-red-500/[0.07] px-4 py-3">
                  <span aria-hidden className="slant mt-1 inline-block h-3 w-1 shrink-0 bg-red-400" />
                  <span className="text-body-sm text-red-300">{error}</span>
                </div>
              )}

              <Button onClick={handleSubmit} disabled={loading} loading={loading} size="lg" fullWidth>
                {loading ? "Creating Account..." : "Create Account"}
              </Button>

              {/* Divider */}
              <div className="flex items-center gap-4">
                <div className="h-px flex-1 bg-line" />
                <span className="font-display text-micro font-bold uppercase text-fg-subtle">Or</span>
                <div className="h-px flex-1 bg-line" />
              </div>

              {/* Google sign-up */}
              <Button onClick={handleGoogle} variant="outline" fullWidth>
                <svg className="size-4" viewBox="0 0 24 24" aria-hidden><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Continue with Google
              </Button>
            </div>
          </div>

          <p className="mt-6 text-center text-body-sm text-fg-subtle">
            Already have an account?{" "}
            <a href="/signin" className="inline-flex min-h-11 items-center font-bold text-apex no-underline hover:underline">Sign In</a>
          </p>
        </div>
      </div>
    </main>
  );
}
