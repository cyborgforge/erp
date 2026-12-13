"use client";

import Link from "next/link";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { ListLayout } from "@erp/ui/components/listLayout";
import type { ListLayoutFilter } from "@erp/ui/components/listLayout";
import { formatINR } from "@erp/ui/lib/format-currency";
import type { ItemKind, ItemMasterRecord } from "@/data/item-master-mock";
import { itemMasterRecords } from "@/data/item-master-mock";

const itemTypes: Record<ItemKind, { label: string; variant: BadgeVariant }> = {
  item: { label: "Item", variant: "info" },
  composite: { label: "Composite", variant: "neutral" },
};

const columns: DataTableColumn<ItemMasterRecord>[] = [
  {
    id: "name",
    header: "Item",
    width: "290px",
    sortValue: (item) => item.name,
    cell: (item) => (
      <Link
        href={`/inventory/items/${encodeURIComponent(item.id)}`}
        className="group inline-flex min-w-0 flex-col text-left"
      >
        <span className="font-semibold text-[#273142] group-hover:text-[#0B57D0]">{item.name}</span>
        <span className="mt-1 text-[10px] text-[#7A8799]">{item.sku}</span>
      </Link>
    ),
  },
  {
    id: "kind",
    header: "Type",
    sortValue: (item) => item.kind,
    cell: (item) => <Badge variant={itemTypes[item.kind].variant} size="xs">{itemTypes[item.kind].label}</Badge>,
  },
  {
    id: "category",
    header: "Category",
    sortValue: (item) => item.category,
    cell: (item) => <span className="text-[12px] text-[#475569]">{item.category}</span>,
  },
  {
    id: "onHand",
    header: "Available stock",
    align: "right",
    sortValue: (item) => item.onHand,
    cell: (item) => (
      <span className={`whitespace-nowrap text-[12px] font-medium tabular-nums ${item.onHand <= item.reorderLevel ? "text-[#B77908]" : "text-[#475569]"}`}>
        {item.onHand} <span className="font-normal text-[#8993A4]">{item.baseUnit}</span>
      </span>
    ),
  },
  {
    id: "sellingPrice",
    header: "Selling price",
    align: "right",
    sortValue: (item) => item.sellingPrice,
    cell: (item) => <span className="whitespace-nowrap text-[12px] font-medium tabular-nums text-[#273142]">{formatINR(item.sellingPrice)}</span>,
  },
  {
    id: "gstRate",
    header: "GST",
    align: "right",
    sortValue: (item) => item.gstRate,
    cell: (item) => <span className="text-[12px] tabular-nums text-[#475569]">{item.gstRate}%</span>,
  },
];

const filters: ListLayoutFilter<ItemMasterRecord>[] = [
  {
    id: "kind",
    label: "Type",
    options: Object.entries(itemTypes).map(([value, type]) => ({ value, label: type.label })),
    getValue: (item) => item.kind,
  },
  {
    id: "category",
    label: "Category",
    options: [...new Set(itemMasterRecords.map((item) => item.category))].map((category) => ({ value: category, label: category })),
    getValue: (item) => item.category,
  },
];

const views = [
  { id: "all", label: "All records", conditions: [] },
  { id: "items", label: "Items", conditions: [{ id: "items-only", field: "kind", operator: "equals" as const, value: "item" }] },
  { id: "composites", label: "Composite items", conditions: [{ id: "composites-only", field: "kind", operator: "equals" as const, value: "composite" }] },
];

export function ItemsListPage() {
  const itemCount = itemMasterRecords.filter((item) => item.kind === "item").length;
  const compositeCount = itemMasterRecords.filter((item) => item.kind === "composite").length;

  return (
    <div className="min-w-0 space-y-3">
      <ListLayout
        header={
          <div className="flex flex-wrap items-end justify-between gap-3 p-4">
            <div>
              <h1 className="text-[18px] font-semibold text-[#273142]">Items &amp; SKUs</h1>
              <p className="mt-1 text-[11px] text-[#7A8799]">Browse and search your item master records.</p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-[#E8EDF3] bg-white px-3 py-2 text-[11px] text-[#64748B]">
              <span className="font-semibold text-[#273142]">{itemMasterRecords.length}</span> records
              <span className="text-[#CBD5E1]">·</span><span>{itemCount} items</span>
              <span className="text-[#CBD5E1]">·</span><span>{compositeCount} composites</span>
            </div>
          </div>
        }
        columns={columns}
        data={itemMasterRecords}
        getRowId={(item) => item.id}
        searchFields={["name", "sku", "category", "brand", "manufacturer"]}
        searchPlaceholder="Search item name, SKU, brand or category"
        filters={filters}
        filterFields={[
          { id: "name", label: "Item name" },
          { id: "sku", label: "SKU" },
          { id: "category", label: "Category" },
          { id: "sellingPrice", label: "Selling price", type: "number" },
          { id: "onHand", label: "Available stock", type: "number" },
        ]}
        views={views}
        pageSize={10}
        emptyLabel="No items match the selected search or filters."
      />
    </div>
  );
}
