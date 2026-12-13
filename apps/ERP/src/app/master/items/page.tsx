"use client";

import { useMemo, useState } from "react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { ListLayout } from "@erp/ui/components/listLayout";
import type { ListLayoutFilter } from "@erp/ui/components/listLayout";
import { PopoverPanel } from "@erp/ui/components/PopoverPanel";
import { formatINR } from "@erp/ui/lib/format-currency";
import { ActionDropdown } from "@erp/ui/components/table-engine/ActionDropdown";
import type { MasterItem } from "@/data/master-items-mock";
import { masterItems } from "@/data/master-items-mock";

const statusStyles: Record<MasterItem["status"], { label: string; variant: BadgeVariant }> = {
  ACTIVE: { label: "Active", variant: "success" },
  INACTIVE: { label: "Inactive", variant: "neutral" },
};

const columns: DataTableColumn<MasterItem>[] = [
  { id: "item_code", header: "Item code", width: "140px", hideable: false, sortValue: (item) => item.item_code, cell: (item) => <span className="whitespace-nowrap font-mono text-[11px] font-semibold text-[#273142]">{item.item_code}</span> },
  { id: "item_name", header: "Item name", width: "230px", hideable: false, sortValue: (item) => item.item_name, cell: (item) => <span className="text-[12px] font-semibold text-[#273142]">{item.item_name}</span> },
  { id: "item_id", header: "Item ID", width: "160px", sortValue: (item) => item.item_id, cell: (item) => <span title={item.item_id} className="font-mono text-[10px] text-[#64748B]">{item.item_id.slice(0, 8)}…</span> },
  { id: "item_type", header: "Type", sortValue: (item) => item.item_type, cell: (item) => <Badge variant={item.item_type === "Goods" ? "info" : "neutral"} size="xs">{item.item_type}</Badge> },
  { id: "item_description", header: "Description", width: "240px", cell: (item) => <span title={item.item_description} className="block max-w-[240px] truncate text-[11px] text-[#64748B]">{item.item_description || "—"}</span> },
  { id: "category_id", header: "Category ID", sortValue: (item) => item.category_id, cell: (item) => <span className="whitespace-nowrap text-[11px] text-[#475569]">{item.category_id}</span> },
  { id: "base_uom_id", header: "Base UOM", sortValue: (item) => item.base_uom_id, cell: (item) => <span className="whitespace-nowrap text-[11px] text-[#475569]">{item.base_uom_id}</span> },
  { id: "purchase_uom_id", header: "Purchase UOM", sortValue: (item) => item.purchase_uom_id, cell: (item) => <span className="whitespace-nowrap text-[11px] text-[#475569]">{item.purchase_uom_id}</span> },
  { id: "sales_uom_id", header: "Sales UOM", sortValue: (item) => item.sales_uom_id, cell: (item) => <span className="whitespace-nowrap text-[11px] text-[#475569]">{item.sales_uom_id}</span> },
  { id: "has_variants", header: "Variants", sortValue: (item) => Number(item.has_variants), cell: (item) => <Badge variant={item.has_variants ? "info" : "neutral"} size="xs">{item.has_variants ? "Yes" : "No"}</Badge> },
  { id: "tracking_mode", header: "Tracking", sortValue: (item) => item.tracking_mode, cell: (item) => <span className="text-[11px] text-[#475569]">{item.tracking_mode}</span> },
  { id: "hsn_sac_code", header: "HSN / SAC", sortValue: (item) => item.hsn_sac_code, cell: (item) => <span className="whitespace-nowrap font-mono text-[11px] text-[#475569]">{item.hsn_sac_code}</span> },
  { id: "tax_group_id", header: "Tax group ID", width: "150px", cell: (item) => <span title={item.tax_group_id} className="font-mono text-[10px] text-[#64748B]">{item.tax_group_id.slice(0, 8)}…</span> },
  { id: "valuation_method", header: "Valuation", sortValue: (item) => item.valuation_method, cell: (item) => <span className="text-[11px] text-[#475569]">{item.valuation_method === "WA" ? "Weighted average" : "FIFO"}</span> },
  { id: "reorder_level", header: "Reorder level", align: "right", sortValue: (item) => item.reorder_level, cell: (item) => <span className="tabular-nums text-[11px] text-[#475569]">{item.reorder_level.toFixed(2)}</span> },
  { id: "is_sellable", header: "Sellable", cell: (item) => <span className="text-[11px] text-[#475569]">{item.is_sellable ? "Yes" : "No"}</span> },
  { id: "is_purchasable", header: "Purchasable", cell: (item) => <span className="text-[11px] text-[#475569]">{item.is_purchasable ? "Yes" : "No"}</span> },
  { id: "is_returnable", header: "Returnable", cell: (item) => <span className="text-[11px] text-[#475569]">{item.is_returnable ? "Yes" : "No"}</span> },
  { id: "status", header: "Status", sortValue: (item) => item.status, cell: (item) => <Badge variant={statusStyles[item.status].variant} size="xs">{statusStyles[item.status].label}</Badge> },
  { id: "brand", header: "Brand", sortValue: (item) => item.brand, cell: (item) => <span className="whitespace-nowrap text-[11px] text-[#475569]">{item.brand || "—"}</span> },
  { id: "manufacturer", header: "Manufacturer", width: "210px", sortValue: (item) => item.manufacturer, cell: (item) => <span className="whitespace-nowrap text-[11px] text-[#475569]">{item.manufacturer || "—"}</span> },
  { id: "sales_tax", header: "Sales tax", align: "right", sortValue: (item) => item.sales_tax, cell: (item) => <span className="tabular-nums text-[11px] text-[#475569]">{item.sales_tax.toFixed(4)}%</span> },
  { id: "sale_price", header: "Sale price", align: "right", sortValue: (item) => item.sale_price, cell: (item) => <span className="whitespace-nowrap tabular-nums text-[11px] text-[#273142]">{formatINR(item.sale_price)}</span> },
  { id: "cost_price", header: "Cost price", align: "right", sortValue: (item) => item.cost_price, cell: (item) => <span className="whitespace-nowrap tabular-nums text-[11px] text-[#475569]">{formatINR(item.cost_price)}</span> },
  { id: "purchase_tax", header: "Purchase tax", align: "right", sortValue: (item) => item.purchase_tax, cell: (item) => <span className="tabular-nums text-[11px] text-[#475569]">{item.purchase_tax.toFixed(4)}%</span> },
  { id: "image_url", header: "Image URL", width: "220px", cell: (item) => <span title={item.image_url} className="block max-w-[220px] truncate text-[10px] text-[#64748B]">{item.image_url || "—"}</span> },
  { id: "note", header: "Note", width: "230px", cell: (item) => <span title={item.note} className="block max-w-[230px] truncate text-[11px] text-[#64748B]">{item.note || "—"}</span> },
];

const filters: ListLayoutFilter<MasterItem>[] = [
  { id: "item_type", label: "Item type", options: [{ value: "Goods", label: "Goods" }, { value: "Service", label: "Service" }], getValue: (item) => item.item_type },
  { id: "tracking_mode", label: "Tracking mode", options: ["None", "Batch", "Serial"].map((value) => ({ value, label: value })), getValue: (item) => item.tracking_mode },
  { id: "category_id", label: "Category", options: [...new Set(masterItems.map((item) => item.category_id))].map((value) => ({ value, label: value })), getValue: (item) => item.category_id },
  { id: "valuation_method", label: "Valuation", options: [{ value: "FIFO", label: "FIFO" }, { value: "WA", label: "Weighted average" }], getValue: (item) => item.valuation_method },
  { id: "status", label: "Status", options: [{ value: "ACTIVE", label: "Active" }, { value: "INACTIVE", label: "Inactive" }], getValue: (item) => item.status },
];

const views = [
  { id: "all", label: "All items", conditions: [] },
  { id: "active", label: "Active", conditions: [{ id: "active-status", field: "status", operator: "equals" as const, value: "ACTIVE" }] },
  { id: "inactive", label: "Inactive", conditions: [{ id: "inactive-status", field: "status", operator: "equals" as const, value: "INACTIVE" }] },
  { id: "services", label: "Services", conditions: [{ id: "service-type", field: "item_type", operator: "equals" as const, value: "Service" }] },
];

export default function MasterItemsPage() {
  const items = masterItems;
  const [visibleColumnIds, setVisibleColumnIds] = useState<Set<string>>(() => new Set(columns.map((column) => column.id)));
  const [moreOpen, setMoreOpen] = useState(false);
  const [columnSettingsOpen, setColumnSettingsOpen] = useState(false);

  const summary = useMemo(() => {
    const active = items.filter((item) => item.status === "ACTIVE").length;
    const goods = items.filter((item) => item.item_type === "Goods").length;
    const services = items.length - goods;
    const withVariants = items.filter((item) => item.has_variants).length;
    return { active, goods, services, withVariants };
  }, [items]);

  const moreMenu = <PopoverPanel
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
    {columnSettingsOpen ? <div>
      <div className="mb-2 flex items-center gap-2 border-b border-[#E9EDF2] pb-2">
        <Button type="button" variant="text" size="xs" label="Back" onClick={() => setColumnSettingsOpen(false)} />
        <span className="text-[12px] font-semibold text-[#273142]">Column settings</span>
      </div>
      <div role="group" aria-label="Visible item columns" className="max-h-64 space-y-1 overflow-y-auto">
        {columns.filter((column) => column.hideable !== false).map((column) => <label key={column.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[11px] text-[#475569] hover:bg-[#F8FAFC]">
          <input type="checkbox" checked={visibleColumnIds.has(column.id)} onChange={(event) => setVisibleColumnIds((current) => {
            const next = new Set(current);
            if (event.target.checked) next.add(column.id); else next.delete(column.id);
            return next;
          })} className="accent-[#0B57D0]" />
          {column.header}
        </label>)}
      </div>
    </div> : <div role="menu" className="space-y-1">
      <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Module settings" onClick={() => { setMoreOpen(false); window.alert("Module settings are not included in this demo."); }} className="justify-start text-left text-[12px]" />
      <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Column settings" onClick={() => setColumnSettingsOpen(true)} className="justify-start text-left text-[12px]" />
      <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Import" onClick={() => { setMoreOpen(false); window.alert("Item import is not included in this demo."); }} className="justify-start text-left text-[12px]" />
      <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Open in reports" onClick={() => { setMoreOpen(false); window.alert("Item reports are not included in this demo."); }} className="justify-start text-left text-[12px]" />
    </div>}
  </PopoverPanel>;

  return <ListLayout
    title="Item Master"
    pageActions={<>
      <ActionDropdown label="Export" actions={[
        { id: "print", label: "Print", onSelect: () => window.print() },
        { id: "pdf", label: "PDF", onSelect: () => window.print() },
      ]} />
      <Button type="button" variant="outline" size="xs" label="Refresh" onClick={() => window.location.reload()} />
      {moreMenu}
    </>}
    primaryCTA={<Button type="button" variant="primary" size="xs" label="+ New item" onClick={() => window.alert("Item creation is not included in this demo.")} />}
    header={<p className="px-1 text-[11px] text-[#7A8799]">Demo item records. Category, unit-of-measure, and tax-group IDs are sample values.</p>}
    data={items}
    columns={columns}
    getRowId={(item) => item.item_id}
    searchFields={["item_id", "item_code", "item_name", "item_description", "category_id", "base_uom_id", "purchase_uom_id", "sales_uom_id", "tracking_mode", "hsn_sac_code", "tax_group_id", "brand", "manufacturer", "status", "note"]}
    searchPlaceholder="Search item code, name, category, HSN, brand or manufacturer"
    filters={filters}
    inlineFilterIds={["item_type", "category_id", "status"]}
    filterFields={[
      { id: "item_code", label: "Item code" },
      { id: "item_name", label: "Item name" },
      { id: "category_id", label: "Category ID" },
      { id: "hsn_sac_code", label: "HSN / SAC" },
      { id: "reorder_level", label: "Reorder level", type: "number" },
      { id: "sale_price", label: "Sale price", type: "number" },
      { id: "cost_price", label: "Cost price", type: "number" },
    ]}
    views={views}
    pageSize={10}
    stickyColumnId="item_code"
    showColumnToggle={false}
    visibleColumnIds={visibleColumnIds}
    onVisibleColumnIdsChange={setVisibleColumnIds}
    emptyLabel="No items match the selected search or filters."
    summary={<div className="grid w-full grid-cols-2 gap-2 xl:grid-cols-4">
      {[["Active items", summary.active], ["Goods", summary.goods], ["Services", summary.services], ["With variants", summary.withVariants]].map(([label, count]) => <div key={label} className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"><p className="text-[10px] text-[#7A8799]">{label}</p><p className="mt-1 text-[16px] font-semibold text-[#273142]">{count}</p></div>)}
    </div>}
  />;
}
