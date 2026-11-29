import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { TEAM_LABEL, toValues } from "@/lib/player-profile";
import { PlayerCard } from "@/components/dashboard/PlayerCard";
import { Backdrop, Button, Container } from "@/components/ui";

type Params = { params: Promise<{ id: string }> };

/** Public player profile. Same data and the same card the player edits in their dashboard. */
async function load(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sb = await createServerSupabase();
  // Row-level security only returns published profiles (or the viewer's own).
  const { data } = await sb.from("player_profiles").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const row = await load((await params).id);
  if (!row) return { title: "Player | Apex Academy" };
  const name = [row.first_name, row.last_name].filter(Boolean).join(" ");
  return {
    title: `${name} | Apex Academy`,
    description: [row.graduation_year && `Class of ${row.graduation_year}`, row.primary_position, row.school].filter(Boolean).join(" · "),
  };
}

export default async function PlayerPage({ params }: Params) {
  const row = await load((await params).id);
  if (!row) notFound();
  const v = toValues(row);
  const team = v.apex_team ? TEAM_LABEL[v.apex_team] : null;

  return (
    <main className="relative overflow-hidden">
      <Backdrop light="right" mark={false} />
      <Container className="relative pb-section pt-[calc(var(--spacing-nav)+3rem)]">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 font-display text-micro font-bold uppercase text-fg-subtle">
            <li><Link href="/teams" className="no-underline hover:text-fg">Teams</Link></li>
            {team && (
              <>
                <li aria-hidden className="text-line-strong">/</li>
                <li><Link href={`/teams/${v.apex_team}`} className="no-underline hover:text-fg">{team}</Link></li>
              </>
            )}
            <li aria-hidden className="text-line-strong">/</li>
            <li aria-current="page" className="text-apex">Player Profile</li>
          </ol>
        </nav>
        <PlayerCard v={v} />
        <div className="mt-8 flex flex-wrap gap-3">
          {team && <Button href={`/teams/${v.apex_team}`} variant="outline">Back To {team}</Button>}
          <Button href="mailto:admin@apexacademy.gg?subject=Recruiting%20inquiry" variant="outline">Recruiting Inquiry</Button>
        </div>
      </Container>
    </main>
  );
}
