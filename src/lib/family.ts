/**
 * Families: one account can hold several players (siblings). Each player has their own
 * profile, tryout registration, evaluation and tuition; orders and saved photos are shared.
 */
export type FamilyPlayer = { id: string; first_name: string | null; last_name: string | null; created_at: string } & Record<string, unknown>;

export const playerName = (p: { first_name?: unknown; last_name?: unknown } | null | undefined) =>
  [p?.first_name, p?.last_name].filter((x) => typeof x === "string" && x.trim()).join(" ").trim();

/** The family this login belongs to: a linked parent gets the primary account's id. */
export async function getFamilyId(sb: { rpc: (fn: string) => PromiseLike<{ data: unknown }> }, userId: string): Promise<string> {
  const { data } = await sb.rpc("family_id");
  return typeof data === "string" && data ? data : userId;
}

export const normName = (s: string | null | undefined) => (s ?? "").toLowerCase().replace(/\s+/g, " ").trim();

/** Which of the family's players a registration or tuition record belongs to. */
export function playerFor<T extends { player_profile_id?: string | null; player_name: string }>(rec: T, players: FamilyPlayer[]) {
  return players.find((p) => p.id === rec.player_profile_id) ?? players.find((p) => normName(playerName(p)) === normName(rec.player_name)) ?? null;
}

/** The family's selected player, remembered per browser and shareable as ?player=. */
const KEY = "apex.player";
export function readSelectedPlayer(): string | null {
  try {
    return new URLSearchParams(window.location.search).get("player") || window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
export function writeSelectedPlayer(id: string | null) {
  try {
    const url = new URL(window.location.href);
    if (id) {
      url.searchParams.set("player", id);
      window.localStorage.setItem(KEY, id);
    } else url.searchParams.delete("player");
    window.history.replaceState(null, "", url);
  } catch {
    /* storage unavailable: selection just isn't remembered */
  }
}
