import {
  LayoutDashboard,
  ChartNoAxesColumn,
  ReceiptText,
  ShoppingBag,
  Users,
  Warehouse,
  Package,
  Landmark,
  ShieldCheck,
  FileText,
  ClipboardList,
  Truck,
  FileMinus,
  FileCheck,
  CreditCard,
  CalendarDays,
  Building2,
  PackageCheck,
  AlertTriangle,
  ArrowLeftRight,
  Barcode,
  Printer,
  ChartPie,
  Banknote,
  FileSpreadsheet,
  FileClock,
  UserRound,
} from "lucide-react";

import type {
  NavigationItemConfig,
  NavigationSectionConfig,
} from "@erp/ui/components/shell/Sidebar";

export const NAVIGATION_SECTIONS: NavigationSectionConfig[] = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        pageTitle: "Home",
        href: "/",
        icon: LayoutDashboard,
      },
    {
        label: "Reports & Analytics",
        href: "/reports",
        icon: ChartNoAxesColumn,
    },
    {
      label: "Super Admin",
      href: "/super-admin",
      icon: ShieldCheck,
    },
    ],
  },
  {
    title: "TRANSACTIONS",
    items: [
      {
        label: "Sales",
        href: "/sales",
        icon: ReceiptText,
        children: [
          {
            label: "Invoices",
            pageTitle: "Sales Invoices",
            href: "/sales/invoices",
            icon: FileText,
            meta: "142",
            metaDisplay: "badge",
            metaVariant: "info",
          },
          {
            label: "Sales Orders",
            href: "/sales/orders",
            icon: ShoppingBag,
            meta: "18 pending",
            metaDisplay: "badge",
            metaVariant: "warning",
          },
          {
            label: "Delivery Challans",
            href: "/sales/delivery-challans",
            icon: Truck,
            meta: "9",
            metaDisplay: "text",
          },
          {
            label: "Credit Notes",
            href: "/sales/credit-notes",
            icon: FileMinus,
            meta: "₹38.4k",
            metaDisplay: "text",
          },
          {
            label: "Estimates & Quotes",
            href: "/sales/estimates",
            icon: FileCheck,
            meta: "3 draft",
            metaDisplay: "text",
          },
          {
            label: "Payment Receipts",
            href: "/sales/receipts",
            icon: CreditCard,
            meta: "Live",
            metaDisplay: "badge",
            metaVariant: "success",
          },
          {
            label: "Monthly GSTR-1 Register",
            pageTitle: "GST Reconciliation",
            href: "/gst/reconciliation",
            icon: CalendarDays,
            showArrow: true,
          },
        ],
      },
      {
        label: "Purchases",
        href: "/purchases",
        icon: ShoppingBag,
        children: [
          {
            label: "Purchase Invoices",
            pageTitle: "Purchase Invoices",
            href: "/purchases/bills",
            icon: ReceiptText,
            meta: "8 due",
            metaDisplay: "badge",
            metaVariant: "info",
          },
          {
            label: "Purchase Orders",
            href: "/purchases/orders",
            icon: ClipboardList,
            meta: "12 active",
            metaDisplay: "text",
          },
          {
            label: "Goods Received (GRN)",
            href: "/purchases/grn",
            icon: PackageCheck,
            meta: "4 pending",
            metaDisplay: "text",
          },
          {
            label: "Debit Notes",
            href: "/purchases/debit-notes",
            icon: FileMinus,
            meta: "₹12,400",
            metaDisplay: "text",
          },
          {
            label: "Vendor Directory",
            href: "/purchases/vendors",
            icon: Users,
            meta: "54 vendors",
            metaDisplay: "text",
          },
          {
            label: "GSTR-2B Reconciled (99.4%)",
            href: "/gst/reconciliation",
            icon: ArrowLeftRight,
            showArrow: true,
          },
        ],
      },
      {
        label: "Parties & Customers",
        href: "/parties",
        icon: Users,
      },
    ],
  },
  {
    title: "STOCK",
    items: [
      {
        label: "Inventory Stock",
        href: "/inventory",
        icon: Warehouse,
        children: [
          {
            label: "Items & SKUs",
            href: "/inventory/items",
            icon: Package,
            meta: "286 active",
            metaDisplay: "badge",
            metaVariant: "info",
          },
          {
            label: "Stock by Location / Hub",
            href: "/inventory/locations",
            icon: Building2,
            meta: "3 Hubs",
            metaDisplay: "text",
          },
          {
            label: "Reorder Alerts",
            href: "/inventory/reorder-alerts",
            icon: AlertTriangle,
            meta: "9 low",
            metaDisplay: "badge",
            metaVariant: "danger",
          },
          {
            label: "Stock Movement Log",
            href: "/inventory/movements",
            icon: ArrowLeftRight,
            meta: "Live",
            metaDisplay: "text",
          },
          {
            label: "Barcode / QR Registry",
            href: "/inventory/barcodes",
            icon: Barcode,
            meta: "Active",
            metaDisplay: "text",
          },
          {
            label: "Print SKU Batch Labels",
            href: "/inventory/print-labels",
            icon: Printer,
            showArrow: true,
          },
        ],
      },
      {
        label: "Items & SKUs",
        href: "/inventory/items",
        icon: Package,
      },
      {
        label: "Inventory Status",
        pageTitle: "Inventory Status",
        href: "/inventory/status",
        icon: ClipboardList,
      },
      {
        label: "Inventory Valuation",
        pageTitle: "Inventory Valuation",
        href: "/inventory/valuation",
        icon: ChartNoAxesColumn,
      },
      {
        label: "Inventory Expiry & Low Stock",
        pageTitle: "Inventory Expiry & Low Stock",
        href: "/inventory/alerts",
        icon: AlertTriangle,
      },
    ],
  },
  {
    title: "MASTER DATA",
    items: [
      {
        label: "Item Master",
        pageTitle: "Item Master",
        href: "/master/items",
        icon: Package,
      },
      {
        label: "Facilities",
        pageTitle: "Facilities",
        href: "/master/facility",
        icon: Package,
      },
      {
        label: "Customer Master",
        pageTitle: "Customer Master",
        href: "/master/customers",
        icon: Users,
      },
      {
        label: "Customer Retail Master",
        pageTitle: "Customer Retail Master",
        href: "/master/retail-customers",
        icon: UserRound,
      },
      {
        label: "Vendor Master",
        pageTitle: "Vendor Master",
        href: "/master/vendors",
        icon: Building2,
      },
    ],
  },
  {
    title: "FINANCE",
    items: [
      {
        label: "Accounting Ledger",
        href: "/accounting",
        icon: Landmark,
        children: [
          {
            label: "Chart of Accounts",
            href: "/accounting/chart-of-accounts",
            icon: ChartPie,
            meta: "120",
            metaDisplay: "badge",
            metaVariant: "info",
          },
          {
            label: "GSTR-1 & GSTR-3B",
            href: "/gst/returns",
            icon: ShieldCheck,
            meta: "Ready",
            metaDisplay: "badge",
            metaVariant: "success",
          },
          {
            label: "E-Way Bills NIC Portal",
            href: "/gst/eway-bills",
            icon: FileText,
            meta: "42 active",
            metaDisplay: "text",
          },
          {
            label: "Cash & Bank Books",
            href: "/accounting/cash-bank",
            icon: Banknote,
            meta: "HDFC TN",
            metaDisplay: "text",
          },
          {
            label: "Trial Balance & P&L",
            href: "/accounting/reports",
            icon: FileSpreadsheet,
            showArrow: true,
          },
        ],
      },
      {
        label: "GST & E-Way",
        href: "/gst",
        icon: ShieldCheck,
        children: [
          {
            label: "GSTR-1 & GSTR-3B",
            href: "/gst/returns",
            icon: FileSpreadsheet,
            meta: "Ready",
            metaDisplay: "badge",
            metaVariant: "success",
          },
          {
            label: "E-Way Bills NIC Portal",
            href: "/gst/eway-bills",
            icon: FileText,
            meta: "42 active",
            metaDisplay: "text",
          },
          {
            label: "GST Reconciliation",
            href: "/gst/reconciliation",
            icon: FileCheck,
          },
          {
            label: "E-Way Bill History",
            href: "/gst/eway-bills/history",
            icon: FileClock,
          },
        ],
      },
      {
        label: "Ledger Transactions",
        pageTitle: "Ledger Transactions",
        href: "/accounts/transactions",
        icon: ReceiptText,
      },
    ],
  },
];

export function getPageTitle(pathname: string): string {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";

  if (normalizedPath === "/") {
    return "Home";
  }

  const findTitle = (
    items: NavigationItemConfig[],
  ): string | undefined => {
    for (const item of items) {
      if (item.href?.replace(/\/+$/, "") === normalizedPath) {
        return item.pageTitle ?? item.label;
      }

      const childTitle = item.children && findTitle(item.children);
      if (childTitle) {
        return childTitle;
      }
    }

    return undefined;
  };

  for (const section of NAVIGATION_SECTIONS) {
    const configuredTitle = findTitle(section.items);
    if (configuredTitle) {
      return configuredTitle;
    }
  }

  if (/^\/inventory\/items\/[^/]+$/.test(normalizedPath)) {
    return "Item Details";
  }

  if (/^\/master\/customers\/[^/]+$/.test(normalizedPath)) {
    return "Customer Details";
  }

  if (/^\/master\/retail-customers\/[^/]+$/.test(normalizedPath)) {
    return "Retail Customer Details";
  }

  if (/^\/master\/vendors\/[^/]+$/.test(normalizedPath)) {
    return "Vendor Details";
  }

  if (/^\/purchases\/bills\/[^/]+$/.test(normalizedPath)) {
    return "Purchase Invoice Details";
  }

  return normalizedPath
    .split("/")
    .filter(Boolean)
    .map((segment) =>
      segment
        .replace(/[-_]+/g, " ")
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" "),
    )
    .join(" ");
}
