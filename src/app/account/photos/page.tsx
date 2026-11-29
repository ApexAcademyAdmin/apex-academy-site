"use client";

import { GALLERY } from "@/lib/gallery";
import { GalleryGrid } from "@/components/GalleryGrid";
import { Button } from "@/components/ui";
import { DashCard, DashEmpty, DashHeader } from "@/components/dashboard/ui";
import { useSavedPhotos } from "@/lib/use-saved-photos";

export default function MyPhotosPage() {
  const saves = useSavedPhotos();
  // Follows the saved list live, so removing a heart here takes the photo off the page right away.
  const photos = GALLERY.filter((p) => saves.saved.has(p.src));

  return (
    <>
      <DashHeader
        eyebrow="My Apex"
        title="My"
        accent="Photos"
        intro="Your private photo collection. Tap the heart on any photo in the team gallery to save it here. Only you can see this page."
        action={<Button href="/gallery" variant="outline" size="sm">Browse Gallery</Button>}
      />
      {!saves.ready ? (
        <div className="h-64 animate-pulse rounded-apex bg-surface" />
      ) : photos.length === 0 ? (
        <DashCard>
          <DashEmpty title="No Saved Photos Yet" action={<Button href="/gallery">Browse The Gallery</Button>}>
            Tap the heart on any photo in the team gallery to save it here.
          </DashEmpty>
        </DashCard>
      ) : (
        <>
          <p className="mb-4 font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{photos.length} Saved Photos</p>
          <GalleryGrid photos={photos} saves={saves} />
        </>
      )}
    </>
  );
}
