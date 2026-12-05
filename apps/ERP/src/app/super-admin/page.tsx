"use client";

import { useErpShell } from "@/config/ui-bindings";
import { AppShell } from "@erp/ui/components/shell/AppShell";
import { SuperAdminLaunchpad } from "@erp/ui/components/super-admin/SuperAdminLaunchpad";

export default function SuperAdminPage() {
  const shell = useErpShell();
  return (
    <AppShell {...shell}>
      <SuperAdminLaunchpad />
    </AppShell>
  );
}
