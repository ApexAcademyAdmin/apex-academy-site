import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { GalleryByYear } from "@/components/GalleryByYear";
import { GALLERY } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Gallery | Apex Academy",
  description: "Apex Academy players in action.",
};

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const { year } = await searchParams;
  return (
    <main>
      <PageHero eyebrow="Season By Season" title="Apex" accent="Gallery" current="Gallery" className="!pb-10 md:!pb-12" />
      <GalleryByYear photos={GALLERY} initialYear={Number(year) || undefined} />
    </main>
  );
}
