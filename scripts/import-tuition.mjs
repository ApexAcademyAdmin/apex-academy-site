// Import families: create each site account (named for the player) with a shared starter password
// that must be changed on first sign-in, then attach tuition, schedule and payment history.
//
//   node scripts/import-tuition.mjs families.json            preview only (changes nothing)
//   IMPORT_PASSWORD='…' node scripts/import-tuition.mjs families.json --apply
//
// families.json:
// [{ "player_name": "Josh Silber", "email": "parent@email.com", "team": "Premier", "season": "2027",
//    "total": 1800,
//    "installments": [{ "label": "Deposit", "amount": 600, "due": "2026-12-01" }, ...],   // optional
//    "payments": [{ "amount": 600, "date": "2026-11-02", "method": "venmo", "note": "" }], // already received
//    "alt_email": "second.parent@email.com",                                              // optional: own login, same family
//    "notes": "staff-only note" }]
// Siblings may share an email: one account, one tuition record per player.
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const APPLY = process.argv.includes("--apply");
const file = process.argv.find((a) => a.endsWith(".json"));
if (!file) throw new Error("Pass the families .json file");

const env = Object.fromEntries(
  fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)
    .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/)).filter(Boolean).map((m) => [m[1], m[2]]),
);
// Realtime is unused; a stub transport keeps Node 20 (no native WebSocket) happy.
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false }, realtime: { transport: class {} } });
const PASSWORD = process.env.IMPORT_PASSWORD;
if (APPLY && (!PASSWORD || PASSWORD.length < 8)) throw new Error("Set IMPORT_PASSWORD (8+ characters) to apply.");

const TEAM = { premier: "premier", "apex premier": "premier", prospects: "prospects", prospect: "prospects", "apex prospects": "prospects" };
const cents = (n) => Math.round(Number(String(n).replace(/[$,]/g, "")) * 100);
const ref = () => "TUI-" + Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
const log = (s) => console.log((APPLY ? "✔ " : "• ") + s);

const families = JSON.parse(fs.readFileSync(file, "utf8"));

// existing users by email
const existing = new Map();
for (let page = 1; ; page++) {
  const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
  if (error) throw error;
  data.users.forEach((u) => existing.set(u.email.toLowerCase(), u));
  if (data.users.length < 1000) break;
}

let problems = 0;
for (const f of families) {
  const email = String(f.email || "").trim().toLowerCase();
  const name = String(f.player_name || "").trim();
  if (!/\S+@\S+\.\S+/.test(email) || !name || !(f.total >= 0)) { console.log(`  ✗ skipped (missing name/email/total): ${JSON.stringify(f).slice(0, 120)}`); problems++; continue; }
  const [first, ...rest] = name.split(/\s+/);
  const total = cents(f.total);
  const paidCents = (f.payments ?? []).reduce((n, p) => n + cents(p.amount), 0);
  const instCents = (f.installments ?? []).reduce((n, i) => n + cents(i.amount), 0);
  if (f.installments?.length && instCents !== total) { console.log(`  ⚠ ${name}: installments add to $${instCents / 100} but total is $${total / 100}`); problems++; }

  // 1. account
  let user = existing.get(email);
  if (!user) {
    log(`create account ${email} (${name})`);
    if (APPLY) {
      const { data, error } = await db.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true, user_metadata: { must_change_password: true, player_name: name }, app_metadata: { apex_verified: true } });
      if (error) { console.log(`  ✗ ${email}: ${error.message}`); problems++; continue; }
      user = data.user; existing.set(email, user);
    }
  } else {
    log(`account exists ${email}`);
    // Apex supplied this email, so mark it verified (lets the family see orders placed with it).
    if (APPLY && !user.app_metadata?.apex_verified) await db.auth.admin.updateUserById(user.id, { app_metadata: { ...user.app_metadata, apex_verified: true } });
  }
  const uid = user?.id;
  let profileId = null;

  if (APPLY && uid) {
    // 2. account name + player profile pre-filled with the player's name and team
    // Account name = the family's first player (siblings keep it); one profile per child.
    const { data: up } = await db.from("user_profiles").select("display_name").eq("user_id", uid).maybeSingle();
    if (!up?.display_name) await db.from("user_profiles").upsert({ user_id: uid, display_name: name, email }, { onConflict: "user_id" });
    const { data: mine } = await db.from("player_profiles").select("id,first_name,last_name").eq("user_id", uid);
    const norm = (x) => String(x ?? "").toLowerCase().replace(/\s+/g, " ").trim();
    const hit = (mine ?? []).find((p) => norm(`${p.first_name} ${p.last_name}`) === norm(name));
    // Staff may have created the roster profile before the family had an account: claim it.
    const { data: orphans } = hit ? { data: [] } : await db.from("player_profiles").select("id,first_name,last_name").is("user_id", null);
    const orphan = (orphans ?? []).find((p) => norm(`${p.first_name} ${p.last_name}`) === norm(name));
    const team = TEAM[String(f.team || "").toLowerCase()] ?? null;
    if (hit) profileId = hit.id;
    else if (orphan) {
      await db.from("player_profiles").update({ user_id: uid, ...(team ? { apex_team: team } : {}) }).eq("id", orphan.id);
      profileId = orphan.id;
    } else {
      const { data: np } = await db.from("player_profiles").insert({ user_id: uid, first_name: first, last_name: rest.join(" "), apex_team: TEAM[String(f.team || "").toLowerCase()] ?? null, status: "draft" }).select("id").single();
      profileId = np?.id ?? null;
    }
  }

  // 2b. second parent: their own login, linked to this family (sees and edits the same players)
  const alt = String(f.alt_email || "").trim().toLowerCase();
  if (alt && alt !== email) {
    if (!/\S+@\S+\.\S+/.test(alt)) { console.log(`  ✗ ${name}: bad second email ${alt}`); problems++; }
    else {
      let altUser = existing.get(alt);
      log(`${altUser ? "link existing" : "create"} parent login ${alt} → ${name}'s family`);
      if (APPLY && uid) {
        if (!altUser) {
          const { data, error } = await db.auth.admin.createUser({ email: alt, password: PASSWORD, email_confirm: true, user_metadata: { must_change_password: true, player_name: name }, app_metadata: { apex_verified: true } });
          if (error) { console.log(`  ✗ ${alt}: ${error.message}`); problems++; }
          else { altUser = data.user; existing.set(alt, altUser); }
        }
        if (altUser && altUser.id !== uid) {
          const { count } = await db.from("player_profiles").select("id", { count: "exact", head: true }).eq("user_id", altUser.id);
          const { data: link } = await db.from("family_members").select("owner_id").eq("member_id", altUser.id).maybeSingle();
          if (count) { console.log(`  ⚠ ${alt} already has its own players; not linked`); problems++; }
          else if (link && link.owner_id !== uid) { console.log(`  ⚠ ${alt} is already linked to another family; not linked`); problems++; }
          else {
            await db.from("family_members").upsert({ member_id: altUser.id, owner_id: uid });
            const { data: aup } = await db.from("user_profiles").select("display_name").eq("user_id", altUser.id).maybeSingle();
            if (!aup?.display_name) await db.from("user_profiles").upsert({ user_id: altUser.id, display_name: name, email: alt }, { onConflict: "user_id" });
          }
        }
      }
    }
  }

  // 3. tuition (replace this player's record for the season so re-running an import is safe)
  const season = String(f.season || "2027");
  log(`tuition ${name}: total $${total / 100}, paid $${paidCents / 100}, balance $${(total - paidCents) / 100}, ${f.installments?.length ?? 0} installments, ${f.payments?.length ?? 0} past payments`);
  if (!APPLY) continue;
  // Update in place so payments made on the site (like a down payment) are kept; re-imports replace
  // only the schedule and previously imported history.
  const { data: found } = await db.from("tuition_accounts").select("id").eq("season", season).ilike("player_name", name)
    .or(uid ? `user_id.eq.${uid},email.eq.${email}` : `email.eq.${email}`).maybeSingle();
  let acct = found;
  if (acct) {
    await db.from("tuition_accounts").update({ user_id: uid, player_profile_id: profileId, email, team: f.team ?? null, total_cents: total }).eq("id", acct.id);
    await db.from("tuition_installments").delete().eq("account_id", acct.id);
    await db.from("tuition_payments").delete().eq("account_id", acct.id).eq("source", "import");
  } else {
    const { data, error: aerr } = await db.from("tuition_accounts").insert({ user_id: uid, player_profile_id: profileId, email, player_name: name, team: f.team ?? null, season, total_cents: total }).select("id").single();
    if (aerr) { console.log(`  ✗ ${name}: ${aerr.message}`); problems++; continue; }
    acct = data;
  }
  if (f.notes) await db.from("staff_notes").upsert({ entity: "tuition", entity_id: acct.id, notes: String(f.notes) });
  if (f.installments?.length) {
    await db.from("tuition_installments").insert(f.installments.map((i, n) => ({ account_id: acct.id, label: i.label || `Payment ${n + 1}`, amount_cents: cents(i.amount), due_date: i.due || null, sort: n })));
  }
  if (f.payments?.length) {
    await db.from("tuition_payments").insert(f.payments.map((p) => ({ account_id: acct.id, reference: ref(), amount_cents: cents(p.amount), status: "paid", source: "import", method: p.method || "venmo", note: p.note || null, created_at: p.date ? `${p.date}T12:00:00Z` : undefined, paid_at: p.date ? `${p.date}T12:00:00Z` : new Date().toISOString() })));
  }
}
console.log(`\n${families.length} rows, ${problems} problem(s).${APPLY ? "" : " Preview only — run with --apply."}`);
