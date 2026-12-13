"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { PopoverPanel } from "@erp/ui/components/PopoverPanel";
import { ListLayout } from "@erp/ui/components/listLayout";
import { ActionDropdown } from "@erp/ui/components/table-engine/ActionDropdown";
import { formatINR } from "@erp/ui/lib/format-currency";
import { salesOrders as sampleOrders, type OrderStatus, type SalesOrder } from "@/data/sales-orders-mock";
import { useRouter } from "next/navigation";

const statuses: Record<OrderStatus, { label: string; variant: BadgeVariant }> = {
  draft: { label: "Draft", variant: "neutral" }, pending: { label: "Pending", variant: "warning" },
  confirmed: { label: "Confirmed", variant: "success" }, processing: { label: "Processing", variant: "info" },
  shipped: { label: "Shipped", variant: "info" }, delivered: { label: "Delivered", variant: "success" },
  cancelled: { label: "Cancelled", variant: "danger" },
};
// data section -------
const columns: DataTableColumn<SalesOrder>[] = [
  { id: "orderNumber", header: "Order Number", width: "160px", sortValue: (row) => row.orderNumber, cell: (row) => <span className="whitespace-nowrap text-[12px] font-semibold text-[#273142]">{row.orderNumber}</span> },
  { id: "orderDate", header: "Order Date", width: "120px", sortValue: (row) => row.orderDate, cell: (row) => <span className="whitespace-nowrap text-[12px] text-[#475569]">{row.orderDate}</span> },
  { id: "customer", header: "Customer", width: "210px", sortValue: (row) => row.customer, cell: (row) => <span className="text-[12px] font-medium text-[#273142]">{row.customer}</span> },
  { id: "warehouse", header: "Warehouse", sortValue: (row) => row.warehouse, cell: (row) => <span className="text-[12px] text-[#475569]">{row.warehouse}</span> },
  { id: "expectedDate", header: "Expected", sortValue: (row) => row.expectedDate, cell: (row) => <span className="whitespace-nowrap text-[12px] text-[#475569]">{row.expectedDate}</span> },
  { id: "items", header: "Items", align: "right", sortValue: (row) => row.itemCount, cell: (row) => <span className="tabular-nums text-[12px] text-[#475569]">{row.itemCount}</span> },
  { id: "total", header: "Order Total", align: "right", sortValue: (row) => row.total, cell: (row) => <span className="whitespace-nowrap text-[12px] font-medium tabular-nums text-[#273142]">{formatINR(row.total)}</span> },
  { id: "isBilled", header: "Billed", sortValue: (row) => Number(row.isBilled), cell: (row) => <Badge variant={row.isBilled ? "success" : "neutral"} size="xs">{row.isBilled ? "Billed" : "Not billed"}</Badge> },
  { id: "paymentAmount", header: "Payment Amount", align: "right", sortValue: (row) => row.paymentAmount, cell: (row) => <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">{formatINR(row.paymentAmount)}</span> },
  { id: "outstanding", header: "Outstanding", align: "right", sortValue: (row) => row.outstanding, cell: (row) => <span className="whitespace-nowrap text-[12px] font-medium tabular-nums text-[#273142]">{formatINR(row.outstanding)}</span> },
  { id: "status", header: "Status", sortValue: (row) => row.status, cell: (row) => <Badge variant={statuses[row.status].variant} size="xs">{statuses[row.status].label}</Badge> },
];
// -----

const views = [
  { id: "all", label: "All orders", conditions: [] },
  { id: "open", label: "Open", conditions: [{ id: "open-status", field: "status", operator: "in" as const, value: ["pending", "confirmed", "processing", "shipped"] }] },
  { id: "drafts", label: "Drafts", conditions: [{ id: "draft-status", field: "status", operator: "equals" as const, value: "draft" }] },
];

type BillingFilter = "all" | "billed" | "unbilled";
type StatusFilter = "all" | OrderStatus;

const warehouses = [...new Set(sampleOrders.map((row) => row.warehouse))];

export default function SalesOrderExperimentPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setOrders(sampleOrders);
    setLoading(false);
  }, []);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [billingFilter, setBillingFilter] = useState<BillingFilter>("all");
  const [visibleColumnIds, setVisibleColumnIds] = useState<Set<string>>(() => new Set(columns.map((column) => column.id)));
  const [moreOpen, setMoreOpen] = useState(false);
  const [columnSettingsOpen, setColumnSettingsOpen] = useState(false);

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesWarehouse = warehouseFilter === "all" || order.warehouse === warehouseFilter;
    const matchesBilling = billingFilter === "all" || order.isBilled === (billingFilter === "billed");
    return matchesStatus && matchesWarehouse && matchesBilling;
  }), [orders, statusFilter, warehouseFilter, billingFilter]);

  const openCount = filteredOrders.filter((order) => ["pending", "confirmed", "processing", "shipped"].includes(order.status)).length;
  const billedCount = filteredOrders.filter((order) => order.isBilled).length;
  const outstandingTotal = filteredOrders.reduce((total, order) => total + order.outstanding, 0);
  const moreMenu = (
    <PopoverPanel
      open={moreOpen}
      onOpenChange={(open) => {
        setMoreOpen(open);
        if (!open) setColumnSettingsOpen(false);
      }}
      trigger={<Button type="button" variant="outline" size="xs" height={28} paddingX={8} gap={5} iconSize={12} label="More" rightIcon={<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="text-[#64748B]"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>} className="text-[9px]" />}
      width={250}
      padding={8}
      align="end"
    >
      {columnSettingsOpen ? (
        <div>
          <div className="mb-2 flex items-center gap-2 border-b border-[#E9EDF2] pb-2">
            <Button type="button" variant="text" size="xs" label="Back" onClick={() => setColumnSettingsOpen(false)} />
            <span className="text-[12px] font-semibold text-[#273142]">Column settings</span>
          </div>
          <div role="group" aria-label="Visible sales order columns" className="max-h-64 space-y-1 overflow-y-auto">
            {columns.filter((column) => column.hideable !== false).map((column) => (
              <label key={column.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[11px] text-[#475569] hover:bg-[#F8FAFC]">
                <input
                  type="checkbox"
                  checked={visibleColumnIds.has(column.id)}
                  onChange={(event) => setVisibleColumnIds((current) => {
                    const next = new Set(current);
                    if (event.target.checked) next.add(column.id);
                    else next.delete(column.id);
                    return next;
                  })}
                  className="accent-[#0B57D0]"
                />
                {column.header}
              </label>
            ))}
          </div>
        </div>
      ) : (
        <div role="menu" className="space-y-1">
          <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Module settings" onClick={() => { setMoreOpen(false); window.alert("Module settings are not included in this sample."); }} className="justify-start text-left text-[12px]" />
          <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Column settings" onClick={() => setColumnSettingsOpen(true)} className="justify-start text-left text-[12px]" />
          <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Import" onClick={() => { setMoreOpen(false); window.alert("Import is not included in this sample."); }} className="justify-start text-left text-[12px]" />
          <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Open in reports" onClick={() => { setMoreOpen(false); window.alert("Reports are not included in this sample."); }} className="justify-start text-left text-[12px]" />
        </div>
      )}
    </PopoverPanel>
  );

  return <div className="min-w-0 space-y-3">
    <ListLayout
      // header={<div className="flex flex-wrap items-center justify-between gap-3 p-4"><div><h1 className="text-[18px] font-semibold text-[#273142]">Sales Orders</h1><p className="mt-1 text-[11px] text-[#7A8799]">Experiment · sample records for the reusable list framework</p></div><Button variant="primary" size="xs" label="New order" /></div>}
      title="Sales Orders"
      pageActions={
        <>
          <ActionDropdown
            label="Export"
            actions={[
              { id: "print", label: "Print", onSelect: () => window.print() },
              { id: "pdf", label: "PDF", onSelect: () => window.print() },
            ]}
          />
          <Button type="button" variant="outline" size="xs" label="Refresh" onClick={() => window.location.reload()} />
          {moreMenu}
        </>
      }
      primaryCTA={<Button type="button" variant="primary" size="xs" label="+ New order" onClick={() => window.alert("Sample action: create a sales order.")} />}
      summary={
        <div className="grid w-full grid-cols-2 gap-2 xl:grid-cols-4">
          <div className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"><p className="text-[10px] text-[#7A8799]">Orders</p><p className="mt-1 text-[16px] font-semibold text-[#273142]">{filteredOrders.length}</p></div>
          <div className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"><p className="text-[10px] text-[#7A8799]">Open orders</p><p className="mt-1 text-[16px] font-semibold text-[#273142]">{openCount}</p></div>
          <div className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"><p className="text-[10px] text-[#7A8799]">Billed</p><p className="mt-1 text-[16px] font-semibold text-[#273142]">{billedCount}</p></div>
          <div className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"><p className="text-[10px] text-[#7A8799]">Outstanding</p><p className="mt-1 text-[16px] font-semibold text-[#273142]">{formatINR(outstandingTotal)}</p></div>
        </div>
      }
      filterActions={[
        <ActionDropdown
          key="status"
          label={statusFilter === "all" ? "Status" : statuses[statusFilter].label}
          actions={[
            { id: "all", label: "All statuses", onSelect: () => setStatusFilter("all") },
            ...Object.entries(statuses).map(([value, status]) => ({
              id: value,
              label: status.label,
              onSelect: () => setStatusFilter(value as OrderStatus),
            })),
          ]}
        />,
        <ActionDropdown
          key="warehouse"
          label={warehouseFilter === "all" ? "Warehouse" : warehouseFilter}
          actions={[
            { id: "all", label: "All warehouses", onSelect: () => setWarehouseFilter("all") },
            ...warehouses.map((warehouse) => ({
              id: warehouse,
              label: warehouse,
              onSelect: () => setWarehouseFilter(warehouse),
            })),
          ]}
        />,
        <ActionDropdown
          key="billing"
          label={billingFilter === "all" ? "Billing" : billingFilter === "billed" ? "Billed" : "Unbilled"}
          actions={[
            { id: "all", label: "All billing states", onSelect: () => setBillingFilter("all") },
            { id: "billed", label: "Billed", onSelect: () => setBillingFilter("billed") },
            { id: "unbilled", label: "Unbilled", onSelect: () => setBillingFilter("unbilled") },
          ]}
        />,
      ]}
      columns={columns} data={filteredOrders} getRowId={(order) => order.id}
      loading={loading}
      stickyColumnId="orderNumber"
      showColumnToggle={false}
      visibleColumnIds={visibleColumnIds}
      onVisibleColumnIdsChange={setVisibleColumnIds}
      searchFields={["orderNumber", "customer", "warehouse"]}
      searchPlaceholder="Search order, customer or warehouse"
      views={views} pageSize={5}
      rowActions={(order) => [
        { id: "view", label: "View order", onSelect: () => router.push(`/experiment/sales-order/${encodeURIComponent(order.orderNumber)}`) },
        { id: "copy", label: "Copy order number", onSelect: () => navigator.clipboard.writeText(order.orderNumber) },
      ]}
      bulkActions={[
        { id: "export-selected", label: "Export selected", onSelect: (orders) => window.alert(`Sample export: ${orders.length} selected orders.`) },
        { id: "print-selected", label: "Print selected", onSelect: () => window.print() },
      ]}
      emptyLabel="No sales orders match the selected filters."
    />
  </div>;
}
