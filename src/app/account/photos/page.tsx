"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { GALLERY, type GalleryPhoto } from "@/lib/gallery";
import { GalleryGrid } from "@/components/GalleryGrid";
import { Button } from "@/components/ui";
import { DashCard, DashEmpty, DashHeader } from "@/components/dashboard/ui";

export default function MyPhotosPage() {
  const [photos, setPhotos] = useState<GalleryPhoto[] | null>(null);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return;
      const { data } = await sb.from("photo_tags").select("photo_src").eq("user_id", user.id);
      const tagged = new Set((data ?? []).map((r) => r.photo_src));
      setPhotos(GALLERY.filter((p) => tagged.has(p.src)));
    })();
  }, []);

  return (
    <>
      <DashHeader eyebrow="My Apex" title="My" accent="Photos" intro="Every gallery photo you're in, tagged by Apex staff. Click any photo to view it full size." />
      {photos === null ? (
        <div className="h-64 animate-pulse rounded-apex bg-surface" />
      ) : photos.length === 0 ? (
        <DashCard>
          <DashEmpty title="No Photos Tagged Yet" action={<Button href="/gallery" variant="outline">Browse The Gallery</Button>}>
            As staff tag you in event photos, they&apos;ll show up here automatically.
          </DashEmpty>
        </DashCard>
      ) : (
        <div className="-mx-4 sm:-mx-6 lg:-mx-10 [&_.container-page]:!px-4 sm:[&_.container-page]:!px-6 lg:[&_.container-page]:!px-10 [&_.container-page]:!pt-0 [&_nav]:hidden">
          <GalleryGrid photos={photos} />
        </div>
      )}
      <p className="mt-6 text-body-sm text-fg-subtle">
        Think you&apos;re missing from a photo? <Link href="/gallery" className="text-apex no-underline hover:underline">Browse the full gallery</Link> and let a coach know.
      </p>
    </>
  );
}
