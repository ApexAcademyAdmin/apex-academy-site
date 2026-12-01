"use client";

import { useEffect, useState } from "react";

/**
 * Staff: every family's login emails (primary parent first), keyed by the family's primary account id.
 * Families with one login aren't in the map; fall back to the record's own email.
 */
export function useFamilyEmails() {
  const [families, setFamilies] = useState<Record<string, string[]>>({});
  useEffect(() => {
    let live = true;
    fetch("/api/staff/family-logins")
      .then((r) => (r.ok ? r.json() : { families: {} }))
      .then((j) => live && setFamilies(j.families ?? {}))
      .catch(() => {});
    return () => { live = false; };
  }, []);
  return (userId: string | null | undefined, fallback: string) => (userId && families[userId]?.length ? families[userId] : [fallback].filter(Boolean));
}
