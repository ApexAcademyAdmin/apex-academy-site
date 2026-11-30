import type { Metadata } from "next";
import { Button } from "@/components/ui";
import { CONTACT } from "@/lib/constants";

export const metadata: Metadata = { title: "Forgot Password | Apex Academy" };

const MAILTO = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Password reset")}&body=${encodeURIComponent("Hi Apex, please reset the password for my account. Player name: ")}`;

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-svh items-center justify-center px-4 pb-section pt-[calc(var(--spacing-nav)+2.5rem)]">
      <div className="rise mx-auto max-w-md text-center">
        <div className="relative mx-auto mb-6 flex size-14 items-center justify-center">
          <span aria-hidden className="slant absolute inset-0 rounded-apex border border-apex/50 bg-apex/[0.08] shadow-glow-sm" />
          <svg className="relative size-6 text-apex" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
          </svg>
        </div>
        <h1 className="text-h2 font-extrabold uppercase">Forgot Your <span className="accent-text">Password?</span></h1>
        <p className="mt-3 text-body text-fg-muted">
          Email us from the address on your account and include your player&apos;s name. We&apos;ll send you a temporary password, and you&apos;ll choose a new one the next time you sign in.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button href={MAILTO}>Email {CONTACT.email}</Button>
          <Button href="/signin" variant="outline">Back to Sign In</Button>
        </div>
      </div>
    </main>
  );
}
