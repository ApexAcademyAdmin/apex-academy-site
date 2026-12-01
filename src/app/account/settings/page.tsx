"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { loadDashboardContext } from "@/lib/dashboard";
import { DashCard, DashHeader } from "@/components/dashboard/ui";
import { cn } from "@/components/ui/cn";
import type { User } from "@supabase/supabase-js";

const field = "min-h-11 w-full rounded-apex border border-line-strong bg-ink px-3.5 text-body-sm text-fg placeholder:text-fg-subtle focus:border-apex focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";
const label = "mb-1.5 block font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle";
const btn = "min-h-11 cursor-pointer rounded-apex border px-5 font-display text-micro font-bold uppercase tracking-eyebrow transition-colors disabled:cursor-not-allowed disabled:opacity-60";

type Msg = { kind: "ok" | "err"; text: string } | null;

function Notice({ msg }: { msg: Msg }) {
  if (!msg) return null;
  return (
    <p role={msg.kind === "err" ? "alert" : "status"} className={cn("mb-4 rounded-apex border px-4 py-3 text-body-sm", msg.kind === "ok" ? "border-apex/30 bg-apex/[0.06] text-apex" : "border-red-400/30 bg-red-400/[0.06] text-red-300")}>
      {msg.text}
    </p>
  );
}

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [staff, setStaff] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<Msg>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<Msg>(null);

  useEffect(() => {
    (async () => {
      const ctx = await loadDashboardContext();
      if (!ctx) return;
      setUser(ctx.user);
      setStaff(ctx.role === "admin");
      const { data: profile } = await createClient().from("user_profiles").select("display_name, phone").eq("user_id", ctx.user.id).maybeSingle();
      if (profile) {
        setDisplayName(profile.display_name || "");
        setPhone(profile.phone || "");
      }
      setLoaded(true);
    })();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setProfileMsg(null);
    const { error } = await createClient()
      .from("user_profiles")
      .upsert({ user_id: user.id, email: user.email, display_name: displayName.trim() || null, phone: phone.trim() || null }, { onConflict: "user_id" });
    setSavingProfile(false);
    setProfileMsg(error ? { kind: "err", text: "Couldn't save. Please try again." } : { kind: "ok", text: "Saved." });
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword.length < 8) return setPasswordMsg({ kind: "err", text: "Use at least 8 characters." });
    if (newPassword !== confirmPassword) return setPasswordMsg({ kind: "err", text: "Passwords don't match." });
    setSavingPassword(true);
    const { error } = await createClient().auth.updateUser({ password: newPassword });
    setSavingPassword(false);
    if (error) return setPasswordMsg({ kind: "err", text: error.message });
    fetch("/api/account/password-changed", { method: "POST" }).catch(() => {});
    setNewPassword("");
    setConfirmPassword("");
    setPasswordMsg({ kind: "ok", text: "Password changed." });
  }

  if (!loaded) return <div className="h-96 animate-pulse rounded-apex bg-surface" />;

  return (
    <>
      <DashHeader
        eyebrow={staff ? "Staff" : "Account"}
        title={staff ? "Staff" : "Account"}
        accent="Settings."
        intro={staff ? "Your staff sign-in and contact details." : "Your sign-in and contact details."}
      />

      <div className="grid gap-4 md:gap-6 lg:grid-cols-2">
        <DashCard title={staff ? "Staff Profile" : "Profile"}>
          <form onSubmit={saveProfile}>
            <Notice msg={profileMsg} />
            <div className="grid gap-4">
              <div>
                <label htmlFor="email" className={label}>Sign-In Email</label>
                <input id="email" type="email" value={user?.email || ""} disabled className={field} />
              </div>
              <div>
                <label htmlFor="name" className={label}>{staff ? "Name" : "Display Name"}</label>
                <input id="name" type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={field} placeholder="Your name" autoComplete="name" />
              </div>
              <div>
                <label htmlFor="phone" className={label}>Phone</label>
                <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} placeholder="(555) 123-4567" autoComplete="tel" />
              </div>
            </div>
            <button type="submit" disabled={savingProfile} className={cn(btn, "mt-5 border-apex bg-apex text-ink hover:bg-apex/90")}>
              {savingProfile ? "Saving..." : "Save"}
            </button>
          </form>
        </DashCard>

        <DashCard title="Change Password">
          <form onSubmit={savePassword}>
            <Notice msg={passwordMsg} />
            <div className="grid gap-4">
              <div>
                <label htmlFor="newpw" className={label}>New Password</label>
                <input id="newpw" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={field} autoComplete="new-password" />
              </div>
              <div>
                <label htmlFor="confirmpw" className={label}>Confirm Password</label>
                <input id="confirmpw" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={field} autoComplete="new-password" />
              </div>
            </div>
            <button type="submit" disabled={savingPassword} className={cn(btn, "mt-5 border-line-strong bg-transparent text-fg hover:border-apex hover:text-apex")}>
              {savingPassword ? "Saving..." : "Update Password"}
            </button>
          </form>
        </DashCard>
      </div>
    </>
  );
}
