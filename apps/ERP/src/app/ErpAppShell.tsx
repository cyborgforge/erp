"use client";

import type { ReactNode } from "react";
import { useErpShell } from "@/config/ui-bindings";
import { AppShell } from "@erp/ui/components/shell/AppShell";

export default function ErpAppShell({ children }: { children: ReactNode }) {
  const shell = useErpShell();

  return <AppShell {...shell}>{children}</AppShell>;
}
