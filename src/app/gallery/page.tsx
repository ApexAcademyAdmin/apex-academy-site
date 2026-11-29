import type { Metadata } from "next";
import { PageHero, Section } from "@/components/ui";
import { GalleryGrid } from "@/components/GalleryGrid";
import { GALLERY } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Gallery | Apex Academy",
  description: "Apex Academy players in action.",
};

export default function GalleryPage() {
  return (
    <main>
      <PageHero eyebrow="Summer 2026" title="Apex" accent="Gallery" current="Gallery" />
      <Section>
        <GalleryGrid photos={GALLERY} />
      </Section>
    </main>
  );
}
