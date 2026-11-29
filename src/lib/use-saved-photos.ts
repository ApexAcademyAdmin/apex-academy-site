"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** The signed-in member's saved gallery photos (private to them). */
export function useSavedPhotos() {
  const [uid, setUid] = useState<string | null | undefined>(undefined);
  const [saved, setSaved] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser().catch(() => ({ data: { user: null } }));
      if (!user) { setUid(null); return; }
      const { data } = await sb.from("photo_saves").select("photo_src").eq("user_id", user.id);
      setSaved(new Set((data ?? []).map((r) => r.photo_src)));
      setUid(user.id);
    })();
  }, []);

  const toggle = useCallback(async (src: string) => {
    if (!uid) {
      window.location.href = "/signin";
      return;
    }
    const sb = createClient();
    const on = saved.has(src);
    setSaved((prev) => {
      const next = new Set(prev);
      if (on) next.delete(src); else next.add(src);
      return next;
    });
    const { error } = on
      ? await sb.from("photo_saves").delete().eq("user_id", uid).eq("photo_src", src)
      : await sb.from("photo_saves").insert({ user_id: uid, photo_src: src });
    if (error) {
      setSaved((prev) => {
        const next = new Set(prev);
        if (on) next.add(src); else next.delete(src);
        return next;
      });
    }
  }, [uid, saved]);

  return { signedIn: !!uid, ready: uid !== undefined, saved, toggle };
}
