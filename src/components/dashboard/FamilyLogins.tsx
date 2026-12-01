"use client";

import { useEffect, useState } from "react";
import { ResetPassword } from "@/components/dashboard/ResetPassword";

type Login = { id: string; email: string; primary: boolean };

/** Staff: the family's logins (each parent signs in with their own email), each with a password reset. */
export function FamilyLogins({ userId, name }: { userId: string | null | undefined; name: string }) {
  const [logins, setLogins] = useState<Login[] | null>(null);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    (async () => {
      const res = await fetch(`/api/staff/family-logins?owner=${userId}`);
      const j = await res.json().catch(() => ({}));
      if (live) setLogins(res.ok ? (j.logins as Login[]) : []);
    })();
    return () => { live = false; };
  }, [userId]);

  if (!userId) return <p className="text-body-sm text-fg-subtle">No site account yet.</p>;
  if (!logins) return null;
  if (!logins.length) return <ResetPassword userId={userId} name={name} />;

  return (
    <div>
      <p className="mb-2 font-display text-micro font-bold uppercase text-fg-subtle">Family Logins</p>
      <ul className="m-0 grid list-none gap-2 p-0">
        {logins.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line pb-2 last:border-0">
            <span className="min-w-0 break-all text-body-sm text-fg">
              {l.email}
              {l.primary && logins.length > 1 && <span className="ml-2 font-display text-micro font-bold uppercase text-fg-subtle">Primary</span>}
            </span>
            <ResetPassword userId={l.id} name={`${name} (${l.email})`} />
          </li>
        ))}
      </ul>
    </div>
  );
}
