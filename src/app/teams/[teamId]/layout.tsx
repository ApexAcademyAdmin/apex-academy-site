import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { isTeamActive } from "@/lib/constants";
import { TeamShell } from "./TeamShell";

export default async function TeamLayout({ children, params }: { children: ReactNode; params: Promise<{ teamId: string }> }) {
  const { teamId } = await params;
  if (!isTeamActive(teamId)) notFound();
  return <TeamShell>{children}</TeamShell>;
}
