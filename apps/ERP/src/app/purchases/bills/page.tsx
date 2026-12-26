"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { ListLayout } from "@erp/ui/components/listLayout";
import { ActionDropdown } from "@erp/ui/components/table-engine/ActionDropdown";
import { formatINR } from "@erp/ui/lib/format-currency";
import { purchaseInvoices as sampleInvoices, type PurchaseInvoice, type PurchaseInvoiceStatus } from "@/data/purchase-invoices-mock";

const statuses: Record<PurchaseInvoiceStatus, { label: string; variant: BadgeVariant }> = {
  draft: { label: "Draft", variant: "neutral" },
  received: { label: "Received", variant: "info" },
  unpaid: { label: "Unpaid", variant: "warning" },
  "partially-paid": { label: "Partially paid", variant: "warning" },
  paid: { label: "Paid", variant: "success" },
  overdue: { label: "Overdue", variant: "danger" },
  cancelled: { label: "Cancelled", variant: "neutral" },
};

const columns: DataTableColumn<PurchaseInvoice>[] = [
  { id: "invoiceNumber", header: "Invoice Number", width: "155px", sortValue: (row) => row.invoiceNumber, cell: (row) => <span className="whitespace-nowrap text-[12px] font-semibold text-[#273142]">{row.invoiceNumber}<small className="mt-1 block text-[10px] font-normal text-[#7A8799]">Vendor ref: {row.vendorInvoiceNumber}</small></span> },
  { id: "invoiceDate", header: "Invoice Date", width: "115px", sortValue: (row) => row.invoiceDate, cell: (row) => <span className="whitespace-nowrap text-[12px] text-[#475569]">{row.invoiceDate}</span> },
  { id: "vendor", header: "Vendor", width: "200px", sortValue: (row) => row.vendor, cell: (row) => <span className="text-[12px] font-medium text-[#273142]">{row.vendor}</span> },
  { id: "warehouse", header: "Warehouse", sortValue: (row) => row.warehouse, cell: (row) => <span className="text-[12px] text-[#475569]">{row.warehouse}</span> },
  { id: "dueDate", header: "Due Date", width: "110px", sortValue: (row) => row.dueDate, cell: (row) => <span className="whitespace-nowrap text-[12px] text-[#475569]">{row.dueDate}</span> },
  { id: "itemCount", header: "Items", align: "right", width: "75px", sortValue: (row) => row.itemCount, cell: (row) => <span className="tabular-nums text-[12px] text-[#475569]">{row.itemCount}</span> },
  { id: "total", header: "Invoice Total", align: "right", sortValue: (row) => row.total, cell: (row) => <span className="whitespace-nowrap text-[12px] font-medium tabular-nums text-[#273142]">{formatINR(row.total)}</span> },
  { id: "paidAmount", header: "Paid", align: "right", sortValue: (row) => row.paidAmount, cell: (row) => <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">{formatINR(row.paidAmount)}</span> },
  { id: "outstanding", header: "Outstanding", align: "right", sortValue: (row) => row.outstanding, cell: (row) => <span className="whitespace-nowrap text-[12px] font-medium tabular-nums text-[#273142]">{formatINR(row.outstanding)}</span> },
  { id: "status", header: "Status", sortValue: (row) => row.status, cell: (row) => <Badge variant={statuses[row.status].variant} size="xs">{statuses[row.status].label}</Badge> },
];

const views = [
  { id: "all", label: "All invoices", conditions: [] },
  { id: "outstanding", label: "Outstanding", conditions: [{ id: "outstanding-balance", field: "outstanding", operator: "gte" as const, value: 1 }] },
  { id: "overdue", label: "Overdue", conditions: [{ id: "overdue-status", field: "status", operator: "equals" as const, value: "overdue" }] },
  { id: "drafts", label: "Drafts", conditions: [{ id: "draft-status", field: "status", operator: "equals" as const, value: "draft" }] },
];

type StatusFilter = "all" | PurchaseInvoiceStatus;
const warehouses = [...new Set(sampleInvoices.map((invoice) => invoice.warehouse))];

function exportInvoicesCSV(invoices: PurchaseInvoice[]) {
  const header = ["Invoice Number", "Vendor Invoice Number", "Invoice Date", "Due Date", "Vendor", "Warehouse", "Items", "Invoice Total", "Paid", "Outstanding", "Status"];
  const rows = invoices.map((invoice) => [invoice.invoiceNumber, invoice.vendorInvoiceNumber, invoice.invoiceDate, invoice.dueDate, invoice.vendor, invoice.warehouse, invoice.itemCount, invoice.total, invoice.paidAmount, invoice.outstanding, statuses[invoice.status].label]);
  const csv = [header, ...rows].map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "purchase-invoices.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function PurchaseInvoicesPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [warehouseFilter, setWarehouseFilter] = useState("all");

  useEffect(() => {
    setInvoices(sampleInvoices);
    setLoading(false);
  }, []);

  const filteredInvoices = useMemo(() => invoices.filter((invoice) => {
    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
    const matchesWarehouse = warehouseFilter === "all" || invoice.warehouse === warehouseFilter;
    return matchesStatus && matchesWarehouse;
  }), [invoices, statusFilter, warehouseFilter]);

  const outstandingInvoices = filteredInvoices.filter((invoice) => invoice.outstanding > 0 && invoice.status !== "cancelled");
  const overdueInvoices = filteredInvoices.filter((invoice) => invoice.status === "overdue");
  const totalOutstanding = outstandingInvoices.reduce((total, invoice) => total + invoice.outstanding, 0);
  const totalValue = filteredInvoices.filter((invoice) => invoice.status !== "cancelled").reduce((total, invoice) => total + invoice.total, 0);

  return <div className="min-w-0 space-y-3">
    <ListLayout
      title="Purchase Invoices"
      pageActions={<>
        <Button type="button" variant="outline" size="xs" label="Export" onClick={() => exportInvoicesCSV(filteredInvoices)} />
        <Button type="button" variant="outline" size="xs" label="Refresh" onClick={() => window.location.reload()} />
      </>}
      primaryCTA={<Button type="button" variant="primary" size="xs" label="+ New invoice" onClick={() => window.alert("Purchase invoice creation is not included in this list view yet.")} />}
      summary={<div className="grid w-full grid-cols-2 gap-2 xl:grid-cols-4">
        <div className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"><p className="text-[10px] text-[#7A8799]">Invoices</p><p className="mt-1 text-[16px] font-semibold text-[#273142]">{filteredInvoices.length}</p></div>
        <div className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"><p className="text-[10px] text-[#7A8799]">Total value</p><p className="mt-1 text-[16px] font-semibold text-[#273142]">{formatINR(totalValue)}</p></div>
        <div className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"><p className="text-[10px] text-[#7A8799]">Overdue</p><p className="mt-1 text-[16px] font-semibold text-[#273142]">{overdueInvoices.length}</p></div>
        <div className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"><p className="text-[10px] text-[#7A8799]">Outstanding</p><p className="mt-1 text-[16px] font-semibold text-[#273142]">{formatINR(totalOutstanding)}</p></div>
      </div>}
      filterActions={[
        <ActionDropdown key="status" label={statusFilter === "all" ? "Status" : statuses[statusFilter].label} actions={[
          { id: "all", label: "All statuses", onSelect: () => setStatusFilter("all") },
          ...Object.entries(statuses).map(([value, status]) => ({ id: value, label: status.label, onSelect: () => setStatusFilter(value as PurchaseInvoiceStatus) })),
        ]} />,
        <ActionDropdown key="warehouse" label={warehouseFilter === "all" ? "Warehouse" : warehouseFilter} actions={[
          { id: "all", label: "All warehouses", onSelect: () => setWarehouseFilter("all") },
          ...warehouses.map((warehouse) => ({ id: warehouse, label: warehouse, onSelect: () => setWarehouseFilter(warehouse) })),
        ]} />,
      ]}
      columns={columns}
      data={filteredInvoices}
      getRowId={(invoice) => invoice.id}
      loading={loading}
      stickyColumnId="invoiceNumber"
      showColumnToggle={false}
      searchFields={["invoiceNumber", "vendorInvoiceNumber", "vendor", "warehouse"]}
      searchPlaceholder="Search invoice, vendor or warehouse"
      views={views}
      pageSize={8}
      rowActions={(invoice) => [
        { id: "view", label: "View invoice", onSelect: () => router.push(`/purchases/bills/${encodeURIComponent(invoice.id)}`) },
        { id: "copy", label: "Copy invoice number", onSelect: () => navigator.clipboard.writeText(invoice.invoiceNumber) },
      ]}
      bulkActions={[
        { id: "export-selected", label: "Export selected", onSelect: (selected) => exportInvoicesCSV(selected) },
        { id: "print-selected", label: "Print selected", onSelect: () => window.print() },
      ]}
      emptyLabel="No purchase invoices match the selected filters."
    />
  </div>;
}
