"use client";

import { createContext, useContext } from "react";
import type {
  ComponentPropsWithoutRef,
  ComponentType,
  JSXElementConstructor,
  ReactNode,
  ReactPortal,
  SVGProps,
} from "react";

export type ErpIcon = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;
export type ErpIconName =
  | "AlertCircle"
  | "AlertTriangle"
  | "Archive"
  | "ArrowDownUp"
  | "ArrowLeftRight"
  | "ArrowRight"
  | "Banknote"
  | "Barcode"
  | "Bell"
  | "BookOpen"
  | "Building2"
  | "CalendarDays"
  | "ChartNoAxesColumn"
  | "Check"
  | "CheckCheck"
  | "ChevronDown"
  | "ChevronRight"
  | "CircleAlert"
  | "CircleHelp"
  | "Clock3"
  | "CreditCard"
  | "Ellipsis"
  | "ExternalLink"
  | "FileCheck"
  | "FileClock"
  | "FileMinus"
  | "FileText"
  | "History"
  | "House"
  | "KeyRound"
  | "Keyboard"
  | "Landmark"
  | "LayoutDashboard"
  | "ListChecks"
  | "LogOut"
  | "Mail"
  | "Package"
  | "PackageCheck"
  | "PanelLeftClose"
  | "PanelLeftOpen"
  | "Pin"
  | "Plus"
  | "Printer"
  | "ReceiptText"
  | "RefreshCw"
  | "RotateCcw"
  | "Search"
  | "Send"
  | "Settings"
  | "Settings2"
  | "ShieldCheck"
  | "ShoppingCart"
  | "SlidersHorizontal"
  | "Star"
  | "Tags"
  | "Truck"
  | "UserRound"
  | "Users"
  | "Warehouse"
  | "X"
  | "Zap";

type DialogPart = JSXElementConstructor<{ children?: ReactNode; className?: string }>;

export interface ErpBindings {
  icons: Record<ErpIconName, ErpIcon>;
  Link: ComponentType<ComponentPropsWithoutRef<"a"> & { href: string }>;
  router: { push: (href: string) => void };
  createPortal: (children: ReactNode, container: Element) => ReactPortal;
  Dialog: {
    Root: JSXElementConstructor<{ children: ReactNode; open: boolean; onOpenChange: (open: boolean) => void }>;
    Portal: DialogPart;
    Overlay: DialogPart;
    Content: DialogPart;
    Title: DialogPart;
    Description: DialogPart;
    Close: JSXElementConstructor<{ children: ReactNode; asChild: boolean }>;
  };
}

export const ErpContext = createContext<ErpBindings | null>(null);

export function useErpBindings() {
  const bindings = useContext(ErpContext);
  if (!bindings) throw new Error("ERP components require AppShell bindings.");
  return bindings;
}
