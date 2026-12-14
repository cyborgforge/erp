"use client";

import { useMemo, useState } from "react";
import { Badge } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { ListLayout } from "@erp/ui/components/listLayout";
import type { ListLayoutFilter } from "@erp/ui/components/listLayout";
import { PopoverPanel } from "@erp/ui/components/PopoverPanel";
import { ActionDropdown } from "@erp/ui/components/table-engine/ActionDropdown";
import type { FacilityRecord, FacilityType } from "@/data/facilities-mock";
import { facilities } from "@/data/facilities-mock";

interface FacilityNode extends FacilityRecord {
  children: FacilityNode[];
}

const facilityTypeLabels: Record<FacilityType, string> = {
  OFFICE: "Office",
  DISTRIBUTION_CENTER: "Distribution center",
  WAREHOUSE: "Warehouse",
  STORE: "Store",
  MANUFACTURING: "Manufacturing",
};

const facilityTypeOptions = Object.entries(facilityTypeLabels).map(([value, label]) => ({ value, label }));
const cityOptions = [...new Set(facilities.flatMap((facility) => facility.city ? [facility.city] : []))].sort().map((value) => ({ value, label: value }));

const columns: DataTableColumn<FacilityNode>[] = [
  { id: "facility_name", header: "Facility", width: "260px", hideable: false, cell: (facility) => <div className="min-w-[180px]"><p className="text-[12px] font-semibold text-[#273142]">{facility.facility_name}</p><p className="mt-0.5 text-[10px] text-[#7A8799]">{facility.facility_code}</p></div> },
  { id: "facility_code", header: "Facility code", width: "145px", sortValue: (facility) => facility.facility_code, cell: (facility) => <span className="whitespace-nowrap font-mono text-[11px] font-medium text-[#475569]">{facility.facility_code}</span> },
  { id: "facility_id", header: "Facility ID", width: "150px", cell: (facility) => <span title={facility.facility_id} className="font-mono text-[10px] text-[#64748B]">{facility.facility_id.slice(0, 8)}…</span> },
  { id: "facility_type", header: "Type", sortValue: (facility) => facility.facility_type, cell: (facility) => <Badge variant="info" size="xs">{facilityTypeLabels[facility.facility_type]}</Badge> },
  { id: "description", header: "Description", width: "240px", cell: (facility) => <span title={facility.description ?? ""} className="block max-w-[240px] truncate text-[11px] text-[#64748B]">{facility.description || "—"}</span> },
  { id: "parent_facility_id", header: "Parent facility ID", width: "150px", cell: (facility) => <span title={facility.parent_facility_id ?? ""} className="font-mono text-[10px] text-[#64748B]">{facility.parent_facility_id?.slice(0, 8) ?? "—"}</span> },
  { id: "is_storage_enabled", header: "Storage", cell: (facility) => <span className="text-[11px] text-[#475569]">{facility.is_storage_enabled ? "Enabled" : "—"}</span> },
  { id: "is_sales_enabled", header: "Sales", cell: (facility) => <span className="text-[11px] text-[#475569]">{facility.is_sales_enabled ? "Enabled" : "—"}</span> },
  { id: "is_purchase_enabled", header: "Purchases", cell: (facility) => <span className="text-[11px] text-[#475569]">{facility.is_purchase_enabled ? "Enabled" : "—"}</span> },
  { id: "is_manufacturing_enabled", header: "Manufacturing", cell: (facility) => <span className="text-[11px] text-[#475569]">{facility.is_manufacturing_enabled ? "Enabled" : "—"}</span> },
  { id: "is_active", header: "Status", sortValue: (facility) => Number(facility.is_active), cell: (facility) => <Badge variant={facility.is_active ? "success" : "neutral"} size="xs">{facility.is_active ? "Active" : "Inactive"}</Badge> },
  { id: "address_line_1", header: "Address line 1", width: "190px", cell: (facility) => <span className="text-[11px] text-[#475569]">{facility.address_line_1 || "—"}</span> },
  { id: "address_line_2", header: "Address line 2", width: "170px", cell: (facility) => <span className="text-[11px] text-[#475569]">{facility.address_line_2 || "—"}</span> },
  { id: "city", header: "City", sortValue: (facility) => facility.city ?? "", cell: (facility) => <span className="text-[11px] text-[#475569]">{facility.city || "—"}</span> },
  { id: "state", header: "State", sortValue: (facility) => facility.state ?? "", cell: (facility) => <span className="text-[11px] text-[#475569]">{facility.state || "—"}</span> },
  { id: "postal_code", header: "Postal code", cell: (facility) => <span className="font-mono text-[11px] text-[#475569]">{facility.postal_code || "—"}</span> },
  { id: "country_code", header: "Country", cell: (facility) => <span className="text-[11px] text-[#475569]">{facility.country_code || "—"}</span> },
  { id: "latitude", header: "Latitude", align: "right", cell: (facility) => <span className="tabular-nums text-[11px] text-[#475569]">{facility.latitude?.toFixed(7) ?? "—"}</span> },
  { id: "longitude", header: "Longitude", align: "right", cell: (facility) => <span className="tabular-nums text-[11px] text-[#475569]">{facility.longitude?.toFixed(7) ?? "—"}</span> },
  { id: "created_at", header: "Created at", width: "170px", sortValue: (facility) => facility.created_at, cell: (facility) => <time className="whitespace-nowrap text-[10px] text-[#64748B]">{facility.created_at}</time> },
  { id: "updated_at", header: "Updated at", width: "170px", sortValue: (facility) => facility.updated_at, cell: (facility) => <time className="whitespace-nowrap text-[10px] text-[#64748B]">{facility.updated_at}</time> },
  { id: "deleted_at", header: "Deleted at", width: "170px", cell: (facility) => <span className="whitespace-nowrap text-[10px] text-[#64748B]">{facility.deleted_at || "—"}</span> },
];

const filters: ListLayoutFilter<FacilityNode>[] = [
  { id: "facility_type", label: "Facility type", options: facilityTypeOptions, getValue: (facility) => facility.facility_type },
  { id: "city", label: "City", options: cityOptions, getValue: (facility) => facility.city },
  { id: "is_active", label: "Status", options: [{ value: "true", label: "Active" }, { value: "false", label: "Inactive" }], getValue: (facility) => String(facility.is_active) },
];

const views = [
  { id: "all", label: "All facilities", conditions: [] },
  { id: "active", label: "Active", conditions: [{ id: "active-facilities", field: "is_active", operator: "equals" as const, value: "true" }] },
  { id: "warehouses", label: "Warehouses", conditions: [{ id: "warehouse-facilities", field: "facility_type", operator: "equals" as const, value: "WAREHOUSE" }] },
];

function buildFacilityTree(records: FacilityRecord[]): FacilityNode[] {
  const nodes = new Map(records.map((facility) => [facility.facility_id, { ...facility, children: [] as FacilityNode[] }]));
  const roots: FacilityNode[] = [];
  for (const facility of records) {
    const node = nodes.get(facility.facility_id)!;
    const parent = facility.parent_facility_id ? nodes.get(facility.parent_facility_id) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}

export default function MasterFacilitiesPage() {
  const facilityTree = useMemo(() => buildFacilityTree(facilities), []);
  const [visibleColumnIds, setVisibleColumnIds] = useState<Set<string>>(() => new Set(columns.map((column) => column.id)));
  const [moreOpen, setMoreOpen] = useState(false);
  const [columnSettingsOpen, setColumnSettingsOpen] = useState(false);
  const summary = useMemo(() => ({
    total: facilities.length,
    active: facilities.filter((facility) => facility.is_active).length,
    storage: facilities.filter((facility) => facility.is_storage_enabled).length,
    cities: new Set(facilities.map((facility) => facility.city).filter(Boolean)).size,
  }), []);
  const moreMenu = <PopoverPanel open={moreOpen} onOpenChange={(open) => {
    setMoreOpen(open);
    if (!open) setColumnSettingsOpen(false);
  }} trigger={<Button type="button" variant="outline" size="xs" height={28} paddingX={8} gap={5} iconSize={12} label="More" rightIcon={<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="text-[#64748B]"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>} className="text-[9px]" />} width={250} padding={8} align="end">
    {columnSettingsOpen ? <div>
      <div className="mb-2 flex items-center gap-2 border-b border-[#E9EDF2] pb-2"><Button type="button" variant="text" size="xs" label="Back" onClick={() => setColumnSettingsOpen(false)} /><span className="text-[12px] font-semibold text-[#273142]">Column settings</span></div>
      <div role="group" aria-label="Visible facility columns" className="max-h-64 space-y-1 overflow-y-auto">
        {columns.filter((column) => column.hideable !== false).map((column) => <label key={column.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[11px] text-[#475569] hover:bg-[#F8FAFC]"><input type="checkbox" checked={visibleColumnIds.has(column.id)} onChange={(event) => setVisibleColumnIds((current) => {
          const next = new Set(current);
          if (event.target.checked) next.add(column.id); else next.delete(column.id);
          return next;
        })} className="accent-[#0B57D0]" />{column.header}</label>)}
      </div>
    </div> : <div role="menu" className="space-y-1">
      <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Module settings" onClick={() => { setMoreOpen(false); window.alert("Facility settings are not included in this demo."); }} className="justify-start text-left text-[12px]" />
      <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Column settings" onClick={() => setColumnSettingsOpen(true)} className="justify-start text-left text-[12px]" />
      <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Import" onClick={() => { setMoreOpen(false); window.alert("Facility import is not included in this demo."); }} className="justify-start text-left text-[12px]" />
      <Button type="button" role="menuitem" variant="ghost" size="sm" fullWidth label="Open in reports" onClick={() => { setMoreOpen(false); window.alert("Facility reports are not included in this demo."); }} className="justify-start text-left text-[12px]" />
    </div>}
  </PopoverPanel>;

  return <ListLayout
    title="Facilities"
    header={<p className="px-1 text-[11px] text-[#7A8799]">Demo facility hierarchy with nested offices, distribution centers, warehouses, and stores.</p>}
    pageActions={<>
      <ActionDropdown label="Export" actions={[{ id: "print", label: "Print", onSelect: () => window.print() }, { id: "pdf", label: "PDF", onSelect: () => window.print() }]} />
      <Button type="button" variant="outline" size="xs" label="Refresh" onClick={() => window.location.reload()} />
      {moreMenu}
    </>}
    primaryCTA={<Button type="button" variant="primary" size="xs" label="+ Add facility" onClick={() => window.alert("Facility creation is not included in this demo.")} />}
    listType="hierarchical"
    data={facilityTree}
    columns={columns}
    getRowId={(facility) => facility.facility_id}
    getChildren={(facility) => facility.children}
    searchFields={["facility_id", "facility_code", "facility_name", "facility_type", "city", "state", "postal_code", "country_code", "description"]}
    searchPlaceholder="Search facility code, name, type, city or description"
    filters={filters}
    inlineFilterIds={["facility_type", "city", "is_active"]}
    filterFields={[
      { id: "facility_code", label: "Facility code" },
      { id: "facility_name", label: "Facility name" },
      { id: "facility_type", label: "Facility type" },
      { id: "city", label: "City" },
      { id: "state", label: "State" },
      { id: "postal_code", label: "Postal code" },
    ]}
    views={views}
    pageSize={10}
    stickyColumnId="facility_name"
    showColumnToggle={false}
    visibleColumnIds={visibleColumnIds}
    onVisibleColumnIdsChange={setVisibleColumnIds}
    emptyLabel="No facilities match the selected search or filters."
    summary={<div className="grid w-full grid-cols-2 gap-2 xl:grid-cols-4">
      {[["Facilities", summary.total], ["Active", summary.active], ["Storage enabled", summary.storage], ["Cities", summary.cities]].map(([label, count]) => <div key={label} className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"><p className="text-[10px] text-[#7A8799]">{label}</p><p className="mt-1 text-[16px] font-semibold text-[#273142]">{count}</p></div>)}
    </div>}
  />;
}
