"use client";

import { useErpShell } from "@/config/ui-bindings";
import { useState } from "react";
import {
  Archive,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Download,
  TrendingUp,
} from "lucide-react";

import { AppShell } from "@erp/ui/components/shell/AppShell";
import { Button } from "@erp/ui/components/Button";

import { PageHeader } from "@erp/ui/components/PageHeader";
import { DateRangeSelector } from "@erp/ui/components/dashboard/DateRangeSelector";
import { KpiCard } from "@erp/ui/components/dashboard/KpiCard";
import { SalesPurchasesChart } from "@erp/ui/components/dashboard/SalesPurchasesChart";
import { MoneyInOutChart } from "@erp/ui/components/dashboard/MoneyInOutChart";
import { OverdueInvoicesTable } from "@erp/ui/components/dashboard/OverdueInvoicesTable";
import { ActivityFeed } from "@erp/ui/components/dashboard/ActivityFeed";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { activityItems, cashFlowData, dashboardKpis, overdueInvoices, salesPurchasesData } from "@/data/dashboard-mock-data";

const charts = { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis };

const kpiIcons = {
  sales: {
    icon: <ClipboardList size={16} />,
    color: "#0B57D0",
    background: "#EAF1FF",
    detailIcon: <TrendingUp size={11} />,
    detailVariant: "success" as const,
  },
  receivables: {
    icon: <ArrowDownLeft size={16} />,
    color: "#A16207",
    background: "#FFF5E5",
    detailIcon: <Clock3 size={11} />,
    detailVariant: "warning" as const,
  },
  payables: {
    icon: <ArrowUpRight size={16} />,
    color: "#64748B",
    background: "#F1F3F6",
    detailIcon: <CalendarClock size={11} />,
    detailVariant: "neutral" as const,
  },
  stock: {
    icon: <Archive size={16} />,
    color: "#0B57D0",
    background: "#EAF1FF",
    detailIcon: <CheckCircle2 size={11} />,
    detailVariant: "success" as const,
  },
};

export default function HomePage() {
  const shell = useErpShell();
  const [dateRange, setDateRange] = useState(
    "This Month · Oct 2026"
  );

  return (
    <AppShell {...shell}>
      <div className="min-w-0 space-y-3">
        <PageHeader
          title="Good morning, Kavitha"
          subtitle="Monday, 12 October 2026"
          context="Tamil Nadu Operations Overview"
          actions={
            <>
              <DateRangeSelector
                value={dateRange}
                onChange={setDateRange}
              />

              <Button
                variant="outline"
                size="xs"
                height={28}
                paddingX={8}
                gap={5}
                leftIcon={<Download />}
                label="Export"
                onClick={() => {
                  console.info("Dashboard export requested");
                }}
              />
            </>
          }
        />

        <section
          aria-label="Financial summary"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
        >
          {dashboardKpis.map((metric) => {
            const config =
              kpiIcons[metric.id as keyof typeof kpiIcons];

            return (
              <KpiCard
                key={metric.id}
                metric={metric}
                icon={config.icon}
                iconColor={config.color}
                iconBackground={config.background}
                detailIcon={config.detailIcon}
                detailVariant={config.detailVariant}
                trendIcon={
                  metric.id === "sales"
                    ? <TrendingUp size={11} />
                    : undefined
                }
              />
            );
          })}
        </section>

        <section
          aria-label="Financial charts"
          className="grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-2"
        >
          <SalesPurchasesChart charts={charts} data={salesPurchasesData} />
          <MoneyInOutChart charts={charts} data={cashFlowData} />
        </section>

        <section
          aria-label="Operational activity"
          className="grid min-w-0 grid-cols-1 items-start gap-3 xl:grid-cols-5"
        >
          <div className="min-w-0 xl:col-span-3">
            <OverdueInvoicesTable invoices={overdueInvoices} />
          </div>

          <div className="min-w-0 xl:col-span-2">
            <ActivityFeed items={activityItems} />
          </div>
        </section>
      </div>
    </AppShell>
  );
}