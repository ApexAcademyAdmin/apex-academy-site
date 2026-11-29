import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { GalleryGrid } from "@/components/GalleryGrid";
import { GALLERY } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Gallery | Apex Academy",
  description: "Apex Academy players in action.",
};

export default function GalleryPage() {
  return (
    <main>
      <PageHero eyebrow="Summer 2026" title="Apex" accent="Gallery" current="Gallery" className="!pb-10 md:!pb-12" />
      <GalleryGrid photos={GALLERY} />
    </main>
  );
}
