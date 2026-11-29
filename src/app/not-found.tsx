import Image from "next/image";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="relative flex flex-1 items-center overflow-hidden pt-(--spacing-nav)">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_45%,rgb(23_252_19/0.08),transparent_70%)]" />
      <Image
        src="/logos/apex-a-mark.fcc03f.png"
        alt=""
        width={720}
        height={720}
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 w-[min(90vw,40rem)] -translate-x-1/2 -translate-y-1/2 opacity-[0.05]"
      />
      <div className="container-page relative flex flex-col items-center py-section text-center rise">
        <p className="font-perf text-mega font-bold accent-text">404</p>
        <h1 className="mt-6 text-h3 font-bold uppercase">This page could not be found.</h1>
        <div className="mt-10">
          <Button href="/">Home</Button>
        </div>
      </div>
    </main>
  );
}
