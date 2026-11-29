"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { Backdrop, Button, Eyebrow, Field, Input, Label, Select, Textarea, cn } from "@/components/ui";
import { CONTACT } from "@/lib/constants";

/* ═══════════════════════════════════════════════
   TYPES & OPTIONS
   ═══════════════════════════════════════════════ */

const POSITIONS = ["C", "1B", "2B", "SS", "3B", "LF", "CF", "RF", "RHP", "LHP", "DH", "UTIL"];
const GRAD_YEARS = ["2026", "2027", "2028", "2029", "2030", "2031", "2032"];
const STATES = ["MA", "CT", "RI", "NH", "ME", "VT", "NY", "NJ", "PA", "Other"];
const STEPS = ["Welcome", "Player Info", "Baseball Info", "Details", "Review"];

type FormData = {
  firstName: string;
  lastName: string;
  dob: string;
  gradYear: string;
  email: string;
  phone: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  city: string;
  state: string;
  primaryPosition: string;
  secondaryPosition: string;
  throws: string;
  bats: string;
  height: string;
  weight: string;
  exitVelo: string;
  pitchingVelo: string;
  sixtyYard: string;
  popTime: string;
  gpa: string;
  currentTeam: string;
  school: string;
  highlightUrl: string;
  profileUrl: string;
  instagram: string;
  notes: string;
};

const EMPTY: FormData = {
  firstName: "", lastName: "", dob: "", gradYear: "", email: "", phone: "",
  parentName: "", parentEmail: "", parentPhone: "", city: "", state: "",
  primaryPosition: "", secondaryPosition: "", throws: "", bats: "",
  height: "", weight: "", exitVelo: "", pitchingVelo: "", sixtyYard: "",
  popTime: "", gpa: "", currentTeam: "", school: "", highlightUrl: "",
  profileUrl: "", instagram: "", notes: "",
};

/* ═══════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════ */

export default function JoinPage() {
  const [step, setStep] = useState(1); // skip the welcome screen — open straight to the form
  const [form, setForm] = useState<FormData>(EMPTY);
  const [submitted, setSubmitted] = useState(false);

  function update(field: keyof FormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function next() { if (step < STEPS.length - 1) setStep(step + 1); }
  function back() { if (step > 1) setStep(step - 1); }

  function submit() {
    // Build mailto link with form data as body
    const subject = `Tryout Registration: ${form.firstName} ${form.lastName} — ${form.gradYear} ${form.primaryPosition}`;
    const body = [
      `PLAYER: ${form.firstName} ${form.lastName}`,
      `DOB: ${form.dob} | Grad Year: ${form.gradYear}`,
      `Email: ${form.email} | Phone: ${form.phone}`,
      ``,
      `PARENT/GUARDIAN: ${form.parentName}`,
      `Email: ${form.parentEmail} | Phone: ${form.parentPhone}`,
      ``,
      `LOCATION: ${form.city}, ${form.state}`,
      `School: ${form.school} | Current Team: ${form.currentTeam}`,
      ``,
      `BASEBALL INFO:`,
      `Position: ${form.primaryPosition}${form.secondaryPosition ? ` / ${form.secondaryPosition}` : ""}`,
      `Throws: ${form.throws} | Bats: ${form.bats}`,
      `Height: ${form.height} | Weight: ${form.weight}`,
      ``,
      `METRICS:`,
      form.exitVelo ? `Exit Velo: ${form.exitVelo}` : "",
      form.pitchingVelo ? `Pitching Velo: ${form.pitchingVelo}` : "",
      form.sixtyYard ? `60yd Dash: ${form.sixtyYard}` : "",
      form.popTime ? `Pop Time: ${form.popTime}` : "",
      form.gpa ? `GPA: ${form.gpa}` : "",
      ``,
      form.highlightUrl ? `Highlights: ${form.highlightUrl}` : "",
      form.profileUrl ? `Profile: ${form.profileUrl}` : "",
      form.instagram ? `Instagram: ${form.instagram}` : "",
      form.notes ? `\nNotes: ${form.notes}` : "",
    ].filter(Boolean).join("\n");

    window.open(`mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    setSubmitted(true);
  }

  if (submitted) return <Confirmation name={form.firstName} />;

  return (
    <main className="flex min-h-svh flex-col">
      {/* ── Mobile progress (sticky under the nav) ── */}
      {step > 0 && (
        <div className="sticky top-(--spacing-nav) z-30 mt-(--spacing-nav) border-b border-line bg-ink/95 backdrop-blur lg:hidden">
          <div className="container-page pb-3 pt-5">
            <p className="font-display text-micro font-bold uppercase text-fg-subtle" aria-live="polite">
              Step {step} of {STEPS.length - 1}
            </p>
            <div aria-hidden className="mt-2.5 grid grid-cols-4 gap-1.5">
              {STEPS.slice(1).map((s, i) => (
                <span key={s} className={cn("slant h-1 rounded-apex transition-colors duration-(--dur-base) ease-apex", i + 1 <= step ? "bg-apex" : "bg-line-strong/60")} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Content ── */}
      <div className={cn("relative flex-1 overflow-x-clip pb-section", step === 0 ? "pt-(--spacing-nav)" : "pt-8 lg:pt-[calc(var(--spacing-nav)+3rem)]")}>
        <Backdrop light="left" markClassName="hidden lg:block -left-40 top-1/3 w-[40rem] -translate-y-1/2 opacity-[0.035]" />
        <div className="container-page relative">
          {step === 0 ? (
            <div className="mx-auto max-w-2xl">
              <WelcomeStep onStart={() => setStep(1)} />
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              {/* ── Left: headline + steps ── */}
              <aside className="lg:col-span-5">
                <div className="lg:sticky lg:top-[calc(var(--spacing-nav)+3rem)]">
                  <Eyebrow className="mb-5">Apex Academy Tryouts</Eyebrow>
                  <h1 className="text-h1 font-extrabold uppercase">
                    Earn Your <span className="accent-text">Spot</span>
                  </h1>
                  <p className="mt-5 max-w-[46ch] text-body text-fg-muted lg:text-body-lg">
                    Apply to become part of one of New England&apos;s premier baseball development programs. Complete the registration below to be evaluated for the upcoming season.
                  </p>
                  <p className="mt-3 hidden max-w-[46ch] text-body-sm text-fg-subtle lg:block">
                    Registration takes approximately 3-5 minutes. Have your baseball metrics and parent/guardian contact information ready.
                  </p>

                  {/* Steps */}
                  <div className="mt-10 hidden max-w-[24rem] lg:block">
                    <div className="flex items-center justify-between font-display text-micro font-bold uppercase text-fg-subtle">
                      <span>Step {step} of {STEPS.length - 1}</span>
                    </div>
                    <div aria-hidden className="mt-3 h-1 overflow-hidden bg-line">
                      <div
                        className="slant h-full origin-left bg-apex transition-[width] duration-(--dur-slow) ease-apex"
                        style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
                      />
                    </div>
                    <ol className="mt-5 list-none divide-y divide-line border-y border-line">
                      {STEPS.slice(1).map((s, i) => {
                        const done = i + 1 < step;
                        const current = i + 1 === step;
                        return (
                          <li
                            key={s}
                            aria-current={current ? "step" : undefined}
                            className="flex min-h-12 items-center gap-4 font-display text-label font-bold uppercase"
                          >
                            <span className={cn("w-7 font-perf text-body-sm", current || done ? "text-apex" : "text-fg-subtle")}>{String(i + 1).padStart(2, "0")}</span>
                            <span className={cn("flex-1 transition-colors duration-(--dur-base)", current ? "text-fg" : done ? "text-fg-muted" : "text-fg-subtle")}>{s}</span>
                            {current && <span aria-hidden className="slant h-4 w-1.5 bg-apex shadow-glow-sm" />}
                            {done && (
                              <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} className="size-4 text-apex"><path d="M3.5 8.5l3 3 6-7" strokeLinecap="square" /></svg>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>
              </aside>

              {/* ── Form panel ── */}
              <div className="lg:col-span-7 lg:col-start-6">
                <div className="md:rounded-apex md:border md:border-line md:bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_60%)] md:shadow-card">
                  <div className="md:p-8 lg:p-10">
                    {step === 1 && <PlayerInfoStep form={form} update={update} />}
                    {step === 2 && <BaseballInfoStep form={form} update={update} />}
                    {step === 3 && <DetailsStep form={form} update={update} />}
                    {step === 4 && <ReviewStep form={form} />}
                  </div>

                  {/* ── Navigation ── */}
                  <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-6 md:mt-0 md:px-8 md:py-5 lg:px-10">
                    <Button variant="ghost" onClick={back} className="-ml-7">
                      Back
                    </Button>
                    {step < STEPS.length - 1 ? (
                      <Button onClick={() => next()}>Continue</Button>
                    ) : (
                      <Button onClick={submit}>Submit Registration</Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

/* ═══════════════════════════════════════════════
   STEP COMPONENTS
   ═══════════════════════════════════════════════ */

function WelcomeStep({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative flex min-h-[70svh] flex-col items-center justify-center py-section text-center">
      {/* Watermark */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03]">
        <Image src="/logos/a-mark-lg.png" alt="" width={500} height={500} className="object-contain" />
      </div>

      <div className="rise relative z-10 flex flex-col items-center">
        <Eyebrow className="mb-4">Apex Academy Tryouts</Eyebrow>

        <h1 className="text-h1 font-extrabold uppercase">
          Earn Your <span className="accent-text">Spot</span>
        </h1>

        <p className="mt-5 max-w-md text-body-lg text-fg-muted">
          Apply to become part of one of New England&apos;s premier baseball development programs. Complete the registration below to be evaluated for the upcoming season.
        </p>

        <p className="mt-3 max-w-sm text-body-sm text-fg-subtle">
          Registration takes approximately 3-5 minutes. Have your baseball metrics and parent/guardian contact information ready.
        </p>

        <div className="mt-10">
          <Button onClick={onStart} size="lg">
            Start Registration
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden><path d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
          </Button>
        </div>
      </div>
    </div>
  );
}

function PlayerInfoStep({ form, update }: { form: FormData; update: (f: keyof FormData, v: string) => void }) {
  return (
    <div>
      <StepHeader title="Player" accent="Information" sub="Tell us about the athlete." />
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextField label="First Name" value={form.firstName} onChange={(v) => update("firstName", v)} required />
          <TextField label="Last Name" value={form.lastName} onChange={(v) => update("lastName", v)} required />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextField label="Date of Birth" value={form.dob} onChange={(v) => update("dob", v)} type="date" required />
          <SelectField label="Graduation Year" value={form.gradYear} onChange={(v) => update("gradYear", v)} options={GRAD_YEARS} required />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextField label="Player Email" value={form.email} onChange={(v) => update("email", v)} type="email" required />
          <TextField label="Player Phone" value={form.phone} onChange={(v) => update("phone", v)} type="tel" />
        </div>

        <GroupDivider>Parent / Guardian</GroupDivider>
        <div className="space-y-5">
          <TextField label="Parent/Guardian Name" value={form.parentName} onChange={(v) => update("parentName", v)} required />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <TextField label="Parent Email" value={form.parentEmail} onChange={(v) => update("parentEmail", v)} type="email" required />
            <TextField label="Parent Phone" value={form.parentPhone} onChange={(v) => update("parentPhone", v)} type="tel" required />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 border-t border-line pt-6 sm:grid-cols-2">
          <TextField label="City" value={form.city} onChange={(v) => update("city", v)} required />
          <SelectField label="State" value={form.state} onChange={(v) => update("state", v)} options={STATES} required />
        </div>
      </div>
    </div>
  );
}

function BaseballInfoStep({ form, update }: { form: FormData; update: (f: keyof FormData, v: string) => void }) {
  return (
    <div>
      <StepHeader title="Baseball" accent="Information" sub="Position, skills, and throwing/batting preferences." />
      <div className="space-y-8">
        {/* Positions */}
        <div role="group" aria-labelledby="join-primary-position">
          <GroupLabel id="join-primary-position">Primary Position <span className="text-apex">*</span></GroupLabel>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {POSITIONS.map((pos) => (
              <Choice
                key={pos}
                active={form.primaryPosition === pos}
                onClick={() => update("primaryPosition", pos)}
              >
                {pos}
              </Choice>
            ))}
          </div>
        </div>

        <div role="group" aria-labelledby="join-secondary-position">
          <GroupLabel id="join-secondary-position">Secondary Position</GroupLabel>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {POSITIONS.filter((p) => p !== form.primaryPosition).map((pos) => (
              <Choice
                key={pos}
                active={form.secondaryPosition === pos}
                onClick={() => update("secondaryPosition", form.secondaryPosition === pos ? "" : pos)}
              >
                {pos}
              </Choice>
            ))}
          </div>
        </div>

        {/* Throws / Bats */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-6">
          <div role="group" aria-labelledby="join-throws">
            <GroupLabel id="join-throws">Throws <span className="text-apex">*</span></GroupLabel>
            <div className="grid grid-cols-3 gap-2">
              {["Right", "Left", "Switch"].map((opt) => (
                <Choice
                  key={opt}
                  active={form.throws === opt}
                  onClick={() => update("throws", opt)}
                >
                  {opt}
                </Choice>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby="join-bats">
            <GroupLabel id="join-bats">Bats <span className="text-apex">*</span></GroupLabel>
            <div className="grid grid-cols-3 gap-2">
              {["Right", "Left", "Switch"].map((opt) => (
                <Choice
                  key={opt}
                  active={form.bats === opt}
                  onClick={() => update("bats", opt)}
                >
                  {opt}
                </Choice>
              ))}
            </div>
          </div>
        </div>

        {/* Physical */}
        <div className="grid grid-cols-2 items-end gap-x-4 gap-y-5 border-t border-line pt-6 sm:grid-cols-4">
          <TextField label="Height" value={form.height} onChange={(v) => update("height", v)} placeholder="6'1&quot;" />
          <TextField label="Weight (lbs)" value={form.weight} onChange={(v) => update("weight", v)} placeholder="185" />
          <TextField label="GPA" value={form.gpa} onChange={(v) => update("gpa", v)} placeholder="3.5" />
          <TextField label="School" value={form.school} onChange={(v) => update("school", v)} />
        </div>
      </div>
    </div>
  );
}

function DetailsStep({ form, update }: { form: FormData; update: (f: keyof FormData, v: string) => void }) {
  return (
    <div>
      <StepHeader title="Additional" accent="Details" sub="Metrics, media, and current team information. All fields optional." />
      <div className="space-y-5">
        {/* Metrics */}
        <GroupDivider first>Performance Metrics</GroupDivider>
        <div className="grid grid-cols-2 items-end gap-x-4 gap-y-5 sm:grid-cols-4">
          <TextField label="Exit Velo (mph)" value={form.exitVelo} onChange={(v) => update("exitVelo", v)} placeholder="85" />
          <TextField label="Pitch Velo (mph)" value={form.pitchingVelo} onChange={(v) => update("pitchingVelo", v)} placeholder="78" />
          <TextField label="60yd Dash (sec)" value={form.sixtyYard} onChange={(v) => update("sixtyYard", v)} placeholder="7.2" />
          <TextField label="Pop Time (sec)" value={form.popTime} onChange={(v) => update("popTime", v)} placeholder="2.0" />
        </div>

        {/* Team */}
        <TextField label="Current Team" value={form.currentTeam} onChange={(v) => update("currentTeam", v)} placeholder="Current travel/school team" />

        {/* Links */}
        <GroupDivider>Media & Links</GroupDivider>
        <div className="space-y-5">
          <TextField label="Highlight Video URL" value={form.highlightUrl} onChange={(v) => update("highlightUrl", v)} placeholder="YouTube, Hudl, etc." />
          <TextField label="Recruiting Profile URL" value={form.profileUrl} onChange={(v) => update("profileUrl", v)} placeholder="Perfect Game, PBR, etc." />
          <TextField label="Instagram Handle" value={form.instagram} onChange={(v) => update("instagram", v)} placeholder="@handle" />
        </div>

        {/* Notes */}
        <div className="border-t border-line pt-6">
          <Label htmlFor="join-notes">Anything else we should know?</Label>
          <Textarea
            id="join-notes"
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            rows={4}
            className="resize-none"
            placeholder="Injuries, availability, specific goals, etc."
          />
        </div>
      </div>
    </div>
  );
}

function ReviewStep({ form }: { form: FormData }) {
  const sections = [
    {
      title: "Player Information",
      rows: [
        ["Name", `${form.firstName} ${form.lastName}`],
        ["DOB", form.dob],
        ["Grad Year", form.gradYear],
        ["Email", form.email],
        ["Phone", form.phone],
        ["Location", `${form.city}, ${form.state}`],
        ["School", form.school],
      ],
    },
    {
      title: "Parent / Guardian",
      rows: [
        ["Name", form.parentName],
        ["Email", form.parentEmail],
        ["Phone", form.parentPhone],
      ],
    },
    {
      title: "Baseball Information",
      rows: [
        ["Position", `${form.primaryPosition}${form.secondaryPosition ? ` / ${form.secondaryPosition}` : ""}`],
        ["Throws / Bats", `${form.throws} / ${form.bats}`],
        ["Height / Weight", `${form.height} / ${form.weight} lbs`],
        ["Current Team", form.currentTeam],
        ["GPA", form.gpa],
      ],
    },
    {
      title: "Metrics",
      rows: [
        ["Exit Velo", form.exitVelo ? `${form.exitVelo} mph` : "—"],
        ["Pitch Velo", form.pitchingVelo ? `${form.pitchingVelo} mph` : "—"],
        ["60yd Dash", form.sixtyYard ? `${form.sixtyYard}s` : "—"],
        ["Pop Time", form.popTime ? `${form.popTime}s` : "—"],
      ],
    },
  ];

  return (
    <div>
      <StepHeader title="Review &" accent="Submit" sub="Confirm your information before submitting." />
      <div className="divide-y divide-line overflow-hidden rounded-apex border border-line bg-ink/40">
        {sections.map((s) => (
          <div key={s.title} className="p-5 md:p-6">
            <h3 className="mb-4 font-display text-label font-bold uppercase text-apex">{s.title}</h3>
            <dl className="space-y-3">
              {s.rows.filter(([, v]) => v).map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-4">
                  <dt className="shrink-0 font-display text-micro font-bold uppercase text-fg-subtle">{label}</dt>
                  <dd className="min-w-0 text-right text-body-sm text-fg [overflow-wrap:anywhere]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <p className="mx-auto mt-6 max-w-[60ch] text-center text-body-sm text-fg-subtle">
        By submitting, you confirm the information above is accurate. Apex Academy coaching staff will review your registration and contact you with next steps.
      </p>
    </div>
  );
}

function Confirmation({ name }: { name: string }) {
  return (
    <main className="flex min-h-svh items-center justify-center pb-section pt-[calc(var(--spacing-nav)+3rem)]">
      <div role="status" className="rise container-page max-w-lg text-center">
        <div className="relative mx-auto mb-8 flex size-16 items-center justify-center">
          <span aria-hidden className="slant absolute inset-0 rounded-apex border border-apex/50 bg-apex/[0.08] shadow-glow-sm" />
          <svg className="relative size-7 text-apex" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden><path d="M5 13l4 4L19 7" /></svg>
        </div>

        <h1 className="text-h1 font-extrabold uppercase">
          Registration <span className="accent-text">Submitted</span>
        </h1>

        <p className="mt-5 text-body-lg text-fg-muted">
          {name}, your tryout registration has been submitted. Our coaching staff will review your information and reach out with next steps.
        </p>

        <p className="mt-3 break-words text-body-sm text-fg-subtle">
          Check your email for a confirmation. If you don&apos;t hear from us within 48 hours, contact us at {CONTACT.email}.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button href="/">Back to Home</Button>
          <Button href={CONTACT.instagram} variant="outline" external>{CONTACT.instagramHandle}</Button>
        </div>
      </div>
    </main>
  );
}

/* ═══════════════════════════════════════════════
   SHARED UI
   ═══════════════════════════════════════════════ */

const fieldId = (label: string) => `join-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;

function StepHeader({ title, accent, sub }: { title: string; accent: string; sub: string }) {
  return (
    <div className="mb-8">
      <h2 className="text-h2 font-extrabold uppercase">
        {title} <span className="accent-text">{accent}</span>
      </h2>
      <p className="mt-2 text-body-sm text-fg-subtle">{sub}</p>
    </div>
  );
}

/** Sub-heading inside a step: label + hairline. */
function GroupDivider({ children, first }: { children: ReactNode; first?: boolean }) {
  return (
    <div className={cn("flex items-center gap-4", !first && "pt-3")}>
      <span aria-hidden className="slant inline-block h-3 w-1 shrink-0 bg-apex" />
      <h3 className="shrink-0 font-display text-label font-bold uppercase text-fg">{children}</h3>
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  );
}

function GroupLabel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mb-3 font-display text-label font-bold uppercase text-fg-muted">
      {children}
    </p>
  );
}

/** Toggle tile for positions / throws / bats. */
function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "group relative isolate flex min-h-12 cursor-pointer select-none items-center justify-center font-display text-body-sm font-bold uppercase",
        "transition-[color,transform] duration-(--dur-fast) ease-apex active:scale-[0.97] focus-visible:outline-none",
        active ? "text-ink" : "text-fg-muted hover:text-fg",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 inset-x-1 -z-10 slant rounded-apex border transition-[background-color,border-color,box-shadow] duration-(--dur-base) ease-apex",
          "group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-[3px] group-focus-visible:outline-apex",
          active
            ? "border-apex bg-apex shadow-glow-sm"
            : "border-line-strong/70 bg-surface group-hover:border-apex/60 group-hover:bg-apex/[0.06]",
        )}
      />
      {children}
    </button>
  );
}

function TextField({ label, value, onChange, type = "text", placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; required?: boolean;
}) {
  const id = fieldId(label);
  return (
    <Field label={label} htmlFor={id} required={required}>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </Field>
  );
}

function SelectField({ label, value, onChange, options, required }: {
  label: string; value: string; onChange: (v: string) => void; options: string[]; required?: boolean;
}) {
  const id = fieldId(label);
  return (
    <Field label={label} htmlFor={id} required={required}>
      <Select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer"
      >
        <option value="">Select</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </Select>
    </Field>
  );
}
