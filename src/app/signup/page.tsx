"use client";

import { useState } from "react";
import { GOOGLE_AUTH_ENABLED } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { Button, Input, Label } from "@/components/ui";
import { AuthLayout } from "@/components/AuthLayout";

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
    const { data, error: authError } = await supabase.auth.signUp({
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

    // Email confirmation is off, so a session comes back: go straight to the account.
    if (data.session) { window.location.href = "/account"; return; }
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
    <AuthLayout
      mode="signup"
      title="Join The"
      accent="Movement"
      intro="Create your account to register your team, manage your roster, and keep your details up to date — all from your own Apex Academy dashboard."
      footer={<>
        Already have an account?{" "}
            <a href="/signin" className="inline-flex min-h-11 items-center font-bold text-apex no-underline hover:underline">Sign In</a>
      </>}
    >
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

          {GOOGLE_AUTH_ENABLED && (
            <>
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
            </>
          )}
        </div>
    </AuthLayout>
  );
}
