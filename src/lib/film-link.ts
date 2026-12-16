import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * One-time-ish upload links for player film. Discord caps attachments at 10 MB on unboosted servers, so /film
 * can hand staff a link to the site instead: a signed, 3-hour token naming the player (and area) the clip is for.
 * The link is only ever shown to the staff member who ran /film (ephemeral reply).
 */
/** p player id, n player name, a area, by who ran /film, k pending note id (film_pending_notes), exp expiry ms. */
export type FilmLink = { p: string; n: string; a: string | null; by: string; k?: string; exp: number };

const key = () => createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").update("apex-film-link-v1").digest();
const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64url");

export function signFilmLink(data: Omit<FilmLink, "exp">, hours = 3) {
  const body = b64(JSON.stringify({ ...data, exp: Date.now() + hours * 3_600_000 }));
  return `${body}.${b64(createHmac("sha256", key()).update(body).digest())}`;
}

export function verifyFilmLink(token: unknown): FilmLink | null {
  if (typeof token !== "string") return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const want = createHmac("sha256", key()).update(body).digest();
  const got = Buffer.from(sig, "base64url");
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  try {
    const d = JSON.parse(Buffer.from(body, "base64url").toString()) as FilmLink;
    return d.exp > Date.now() && typeof d.p === "string" ? d : null;
  } catch {
    return null;
  }
}

/**
 * Permanent link to one note picture for the Discord card (Discord fetches embed images without a login).
 * Only posted in the staff-only #practice-film channel; signed so paths can't be guessed or swapped.
 */
export const signPic = (path: string) => `${b64(path)}.${b64(createHmac("sha256", key()).update(`pic:${path}`).digest()).slice(0, 32)}`;
export function verifyPic(token: unknown): string | null {
  if (typeof token !== "string") return null;
  const [body] = token.split(".");
  if (!body) return null;
  const path = Buffer.from(body, "base64url").toString();
  const want = Buffer.from(signPic(path));
  const got = Buffer.from(token);
  return got.length === want.length && timingSafeEqual(got, want) ? path : null;
}
