"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui";
import { DashCard, DashEmpty, DashHeader, REG_STATUS, StatusPill, shortDate } from "@/components/dashboard/ui";
import { cn } from "@/components/ui/cn";

type Reg = { id: string; status: string; player_name: string; grad_year: string | null; primary_position: string | null; created_at: string };
const STEPS = ["received", "reviewing", "accepted"] as const;

export default function RegistrationPage() {
  const [regs, setRegs] = useState<Reg[] | null>(null);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return;
      const { data } = await sb.from("tryout_registrations").select("id,status,player_name,grad_year,primary_position,created_at").eq("user_id", user.id).order("created_at", { ascending: false });
      setRegs((data as Reg[]) ?? []);
    })();
  }, []);

  return (
    <>
      <DashHeader eyebrow="My Apex" title="Tryout" accent="Registration" intro="Track the status of registrations submitted while signed in." action={<Button href="/join" variant="outline" size="sm">New Registration</Button>} />
      {regs === null ? (
        <div className="h-40 animate-pulse rounded-apex bg-surface" />
      ) : regs.length === 0 ? (
        <DashCard><DashEmpty title="No Registration Yet" action={<Button href="/join">Register For Tryouts</Button>}>Register while signed in and you can follow its status here.</DashEmpty></DashCard>
      ) : (
        <div className="space-y-4">
          {regs.map((r) => {
            const st = REG_STATUS[r.status] ?? { label: r.status, tone: "neutral" as const };
            const idx = r.status === "declined" ? 1 : STEPS.indexOf(r.status as (typeof STEPS)[number]);
            return (
              <DashCard key={r.id} title={r.player_name} action={<StatusPill tone={st.tone}>{st.label}</StatusPill>}>
                <p className="text-body-sm text-fg-muted">
                  {[r.grad_year && `Class of ${r.grad_year}`, r.primary_position, `Submitted ${shortDate(r.created_at)}`].filter(Boolean).join("  ·  ")}
                </p>
                <ol className="mt-5 grid list-none grid-cols-3 gap-2">
                  {STEPS.map((s, i) => {
                    const done = r.status !== "declined" && i <= idx;
                    return (
                      <li key={s}>
                        <span aria-hidden className={cn("slant block h-1.5 rounded-apex", done ? "bg-apex" : "bg-line-strong")} />
                        <span className={cn("mt-2 block font-display text-micro font-bold uppercase", done ? "text-fg" : "text-fg-subtle")}>{REG_STATUS[s].label}</span>
                      </li>
                    );
                  })}
                </ol>
                {r.status === "declined" && <p className="mt-4 text-body-sm text-fg-muted">Thank you for trying out. Reach out to a coach with any questions.</p>}
              </DashCard>
            );
          })}
        </div>
      )}
    </>
  );
}
