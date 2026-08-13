import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { sendEmail, adminEmail, regNumber, nominationAdminEmail, nominationConfirmationEmail, type Nomination } from "@/lib/email";

// ── Best-effort in-memory rate limit (per IP) ────────────────
// Same caveat as /api/register-team: serverless instances are ephemeral, so
// this throttles bursts within a warm instance rather than enforcing a hard
// global limit. Pair with the honeypot below.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const clean = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (rateLimited(ip)) {
      return NextResponse.json({ error: "Too many attempts. Please try again in a minute." }, { status: 429 });
    }

    const body = await req.json();

    // Honeypot: real users never fill this hidden field.
    if (clean(body.company)) {
      return NextResponse.json({ success: true }); // silently accept-and-drop
    }

    const nomination: Nomination = {
      coachName: clean(body.coachName, 120),
      coachEmail: clean(body.coachEmail, 160).toLowerCase(),
      coachPhone: clean(body.coachPhone, 40),
      coachRole: clean(body.coachRole, 80),
      organization: clean(body.organization, 120),
      playerName: clean(body.playerName, 120),
      playerAge: clean(body.playerAge, 8),
      playerGradYear: clean(body.playerGradYear, 8),
      playerPosition: clean(body.playerPosition, 8),
      playerSecondary: clean(body.playerSecondary, 8),
      playerSchool: clean(body.playerSchool, 120),
      playerCity: clean(body.playerCity, 80),
      playerState: clean(body.playerState, 4),
      reason: clean(body.reason, 2000),
    };

    // ── Validate ──
    const required: [keyof Nomination, string][] = [
      ["coachName", "Please enter your name."],
      ["coachRole", "Please select your role."],
      ["organization", "Please enter your organization."],
      ["playerName", "Please enter the player's name."],
      ["playerAge", "Please select an age group."],
      ["playerGradYear", "Please select a grad year."],
      ["playerPosition", "Please select a primary position."],
      ["playerSchool", "Please enter the player's school."],
      ["playerCity", "Please enter the player's city."],
      ["reason", "Please tell us why you're nominating this player."],
    ];
    for (const [field, message] of required) {
      if (!nomination[field]) return NextResponse.json({ error: message }, { status: 400 });
    }
    if (!isEmail(nomination.coachEmail)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    // ── Notify (non-blocking on failure) ──
    // Nominations aren't persisted yet, so the ID is a reference for the email
    // thread only. Once a nominations table exists, derive it from the row id.
    const nomNumber = regNumber(randomUUID());
    const eventUrl = `${req.nextUrl.origin}/league/showcase`;

    const adminMsg = nominationAdminEmail(nomination, { nomNumber, eventUrl });
    const coachMsg = nominationConfirmationEmail(nomination, { nomNumber, eventUrl });

    const [adminResult] = await Promise.allSettled([
      sendEmail({ to: adminEmail(), subject: adminMsg.subject, html: adminMsg.html, text: adminMsg.text, replyTo: nomination.coachEmail, template: "nomination_admin" }),
      sendEmail({ to: nomination.coachEmail, subject: coachMsg.subject, html: coachMsg.html, text: coachMsg.text, replyTo: adminEmail(), template: "nomination_confirmation" }),
    ]);

    // If the admin notification didn't send, the nomination is lost — tell the
    // coach rather than showing a success screen for a submission nobody got.
    const adminDelivered = adminResult.status === "fulfilled" && adminResult.value === true;
    if (!adminDelivered) {
      return NextResponse.json(
        { error: "We couldn't submit your nomination. Please try again or email us directly." },
        { status: 502 },
      );
    }

    return NextResponse.json({ success: true, nomNumber });
  } catch {
    return NextResponse.json({ error: "Failed to process nomination" }, { status: 500 });
  }
}
