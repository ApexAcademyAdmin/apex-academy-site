"use client";

import { useEffect, useState, type ReactNode } from "react";
import { loadDashboardContext } from "@/lib/dashboard";
import { DashCard, DashEmpty } from "@/components/dashboard/ui";

/** Renders children only for staff (admin_profiles). Database rules enforce this too. */
export function StaffOnly({ children }: { children: ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => { loadDashboardContext().then((c) => setOk(c?.realRole === "admin")); }, []);
  if (ok === null) return <div className="h-48 animate-pulse rounded-apex bg-surface" />;
  if (!ok) return <DashCard><DashEmpty title="Staff Only">This page is only available to Apex staff.</DashEmpty></DashCard>;
  return <>{children}</>;
}
