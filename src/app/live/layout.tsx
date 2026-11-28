import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LIVE_ENABLED } from "@/lib/constants";

export default function LiveLayout({ children }: { children: ReactNode }) {
  if (!LIVE_ENABLED) notFound();
  return children;
}
