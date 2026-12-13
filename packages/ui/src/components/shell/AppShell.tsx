"use client";

import { useState } from "react";
import { ErpContext, type ErpBindings } from "./ErpBindings";
import type { NavigationSectionConfig } from "./navigation-types";
import type { ReactNode } from "react";

import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { Workspace } from "@erp/ui/components/Workspace";
import type { GlobalPanel } from "./TopBar";
import { cn } from "@erp/ui/lib/utils";

interface AppShellProps {
  children: ReactNode;
  bindings: ErpBindings;
  pathname: string;
  pageTitle?: string;
  sections: NavigationSectionConfig[];
  initialSidebarPinned?: boolean;
  onGlobalPanelOpen?: (panel: GlobalPanel) => void;
  className?: string;
}

export function AppShell({
  children,
  bindings,
  pathname,
  pageTitle = "Home",
  sections,
  initialSidebarPinned = false,
  onGlobalPanelOpen,
  className,
}: AppShellProps) {
  const [sidebarPinned, setSidebarPinned] = useState(
    initialSidebarPinned
  );

  return (
    <ErpContext.Provider value={bindings}>
      <div className={cn("min-h-screen bg-[#F5F6F8]", className)}>
        <TopBar
          pageTitle={pageTitle}
          onOpenPanel={onGlobalPanelOpen}
          className="fixed inset-x-0 top-0 z-[100]"
        />

        <div className="flex min-h-screen items-stretch pt-[48px]">
          <Sidebar
            sections={sections}
            pinned={sidebarPinned}
            activePath={pathname}
            onPinChange={setSidebarPinned}
          />

          <Workspace className="min-h-[calc(100vh-48px)]">
            {children}
          </Workspace>
        </div>
      </div>
    </ErpContext.Provider>
  );
}

export default AppShell;