"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Barcode,
  Boxes,
  Check,
  ChevronRight,
  ClipboardList,
  FileText,
  Layers3,
  Package,
  Pill,
  Search,
  ShieldCheck,
  Tag,
  Warehouse,
} from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import { Card } from "@erp/ui/components/Card";
import type { ItemKind, ItemMasterRecord } from "@/data/item-master-mock";
import { itemMasterRecords } from "@/data/item-master-mock";

type DetailTab = "overview" | "pricing" | "inventory" | "compliance" | "components" | "activity";

const itemGroups: { kind: ItemKind; label: string; icon: typeof Package }[] = [
  { kind: "item", label: "Items", icon: Package },
  { kind: "composite", label: "Composite items", icon: Boxes },
];

const detailTabs: { id: DetailTab; label: string; icon: typeof FileText }[] = [
  { id: "overview", label: "Overview", icon: FileText },
  { id: "pricing", label: "Pricing", icon: Tag },
  { id: "inventory", label: "Inventory", icon: Warehouse },
  { id: "compliance", label: "Tax & compliance", icon: ShieldCheck },
  { id: "components", label: "Components", icon: Layers3 },
  { id: "activity", label: "Activity", icon: Activity },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] text-[#7A8799]">{label}</dt>
      <dd className="mt-1 break-words text-[13px] font-medium text-[#273142]">{value}</dd>
    </div>
  );
}

function SectionTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-[14px] font-semibold text-[#273142]">{title}</h2>
      {description && <p className="mt-1 text-[11px] leading-5 text-[#7A8799]">{description}</p>}
    </div>
  );
}

function Metric({
  label,
  value,
  detail,
  tone = "neutral",
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: "neutral" | "warning" | "success";
}) {
  const toneClass = tone === "warning" ? "text-[#B45309]" : tone === "success" ? "text-[#16834A]" : "text-[#273142]";

  return (
    <div className="rounded-lg border border-[#E8EDF3] bg-white p-3.5">
      <p className="text-[11px] text-[#7A8799]">{label}</p>
      <p className={`mt-1.5 text-[18px] font-semibold tabular-nums ${toneClass}`}>{value}</p>
      {detail && <p className="mt-1 text-[10px] text-[#8993A4]">{detail}</p>}
    </div>
  );
}

function OverviewTab({ item }: { item: ItemMasterRecord }) {
  const lowStock = item.onHand <= item.reorderLevel;

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.9fr)]">
      <Card className="p-5">
        <SectionTitle title="Item information" description="Core identifiers and classification used across your pharmacy operations." />
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          <Field label="Item name" value={item.name} />
          <Field label="SKU / item code" value={item.sku} />
          <Field label="Item category" value={item.category} />
          <Field label="Brand" value={item.brand} />
          <Field label="Manufacturer" value={item.manufacturer} />
          <Field label="Stock unit" value={item.baseUnit} />
        </dl>
        <div className="mt-5 rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] p-3.5">
          <p className="text-[11px] font-medium text-[#475569]">Description</p>
          <p className="mt-1.5 text-[12px] leading-5 text-[#64748B]">{item.description}</p>
        </div>
      </Card>
      <Card className="p-5">
        <SectionTitle title="Stock snapshot" description="Current availability across your locations." />
        <div className="grid grid-cols-2 gap-2.5">
          <Metric label="Total on hand" value={`${item.onHand}`} detail={item.baseUnit} tone={lowStock ? "warning" : "neutral"} />
          <Metric label="Reorder point" value={`${item.reorderLevel}`} detail={item.baseUnit} />
        </div>
        <div className={`mt-3 flex items-start gap-2.5 rounded-lg p-3 ${lowStock ? "border border-[#FDE4BC] bg-[#FFFAF1]" : "border border-[#D8F0E1] bg-[#F3FBF6]"}`}>
          {lowStock ? <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[#B77908]" /> : <Check size={15} className="mt-0.5 shrink-0 text-[#16834A]" />}
          <div>
            <p className={`text-[11px] font-semibold ${lowStock ? "text-[#9A5B08]" : "text-[#16834A]"}`}>{lowStock ? "Below reorder level" : "Stock level is healthy"}</p>
            <p className="mt-1 text-[10px] leading-4 text-[#7A8799]">{lowStock ? "Consider replenishing this item soon." : `Stored across ${item.locations.length} locations.`}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-[#EEF1F5] pt-3 text-[11px]">
          <span className="text-[#7A8799]">Primary warehouse</span>
          <span className="font-medium text-[#475569]">{item.warehouse}</span>
        </div>
      </Card>
    </div>
  );
}

function PricingTab({ item }: { item: ItemMasterRecord }) {
  const margin = item.sellingPrice - item.purchasePrice;
  const marginPercent = item.sellingPrice ? (margin / item.sellingPrice) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Selling price" value={formatCurrency(item.sellingPrice)} detail={`Per ${item.baseUnit}`} />
        <Metric label="Purchase price" value={formatCurrency(item.purchasePrice)} detail={`Per ${item.baseUnit}`} />
        <Metric label="Maximum retail price" value={formatCurrency(item.mrp)} detail="Inclusive of applicable taxes" />
        <Metric label="Gross margin" value={`${marginPercent.toFixed(1)}%`} detail={`${formatCurrency(margin)} per unit`} tone="success" />
      </div>
      <Card className="p-5">
        <SectionTitle title="Price configuration" description="Selling and purchase values configured for this item." />
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Sales price list" value={`${formatCurrency(item.sellingPrice)} / ${item.baseUnit}`} />
          <Field label="Last purchase rate" value={`${formatCurrency(item.purchasePrice)} / ${item.baseUnit}`} />
          <Field label="Price includes tax" value="Yes" />
          <Field label="Default GST rate" value={`${item.gstRate}%`} />
          <Field label="Margin amount" value={formatCurrency(margin)} />
          <Field label="Price updated" value={item.updatedAt} />
        </dl>
      </Card>
    </div>
  );
}

function InventoryTab({ item }: { item: ItemMasterRecord }) {
  const lowStock = item.onHand <= item.reorderLevel;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Metric label="Available quantity" value={`${item.onHand}`} detail={item.baseUnit} tone={lowStock ? "warning" : "neutral"} />
        <Metric label="Reorder level" value={`${item.reorderLevel}`} detail={item.baseUnit} />
        <Metric label="Locations stocked" value={`${item.locations.length}`} detail="Active warehouse locations" />
      </div>
      <Card className="overflow-hidden">
        <div className="p-5 pb-3">
          <SectionTitle title="Stock by location" description="Available quantity and batch count at each warehouse." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="border-y border-[#E9EDF2] bg-[#FAFBFC] text-[10px] font-semibold uppercase tracking-wide text-[#7A8799]">
                <th className="px-5 py-3">Location</th>
                <th className="px-4 py-3 text-right">Available</th>
                <th className="px-4 py-3 text-right">Active batches</th>
                <th className="px-5 py-3 text-right">Stock status</th>
              </tr>
            </thead>
            <tbody>
              {item.locations.map((location) => (
                <tr key={location.name} className="border-b border-[#EEF1F5] last:border-0">
                  <td className="px-5 py-3.5 text-[12px] font-medium text-[#273142]">{location.name}</td>
                  <td className="px-4 py-3.5 text-right text-[12px] tabular-nums text-[#475569]">{location.quantity} <span className="text-[#8993A4]">{item.baseUnit}</span></td>
                  <td className="px-4 py-3.5 text-right text-[12px] tabular-nums text-[#475569]">{location.batches}</td>
                  <td className="px-5 py-3.5 text-right"><Badge variant={location.quantity > 0 ? "success" : "warning"} size="xs">{location.quantity > 0 ? "In stock" : "Out of stock"}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="flex items-start gap-2.5 rounded-lg border border-[#E8EDF3] bg-white p-4">
        <ClipboardList size={15} className="mt-0.5 shrink-0 text-[#64748B]" />
        <div><p className="text-[11px] font-medium text-[#334155]">Batch and expiry tracking</p><p className="mt-1 text-[11px] leading-5 text-[#7A8799]">Batch-level quantities and expiry dates are managed from the stock movement and goods-received workflows.</p></div>
      </div>
    </div>
  );
}

function ComplianceTab({ item }: { item: ItemMasterRecord }) {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
      <Card className="p-5">
        <SectionTitle title="Tax classification" description="Tax and statutory classification used on purchase and sales documents." />
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          <Field label="HSN / SAC code" value={item.hsn} />
          <Field label="GST rate" value={`${item.gstRate}%`} />
          <Field label="Tax treatment" value="Taxable" />
          <Field label="Tax included in selling price" value="Yes" />
        </dl>
      </Card>
      <Card className="p-5">
        <SectionTitle title="Pharmacy & product details" description="Product identifiers and handling information." />
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-1">
          <Field label="Prescription category" value={item.schedule} />
          <Field label="Manufacturer" value={item.manufacturer} />
          <Field label="Barcode / GTIN" value={item.barcode} />
          <Field label="Storage instructions" value={item.storage} />
        </dl>
      </Card>
    </div>
  );
}

function ComponentsTab({ item }: { item: ItemMasterRecord }) {
  if (!item.components?.length) {
    return (
      <Card className="p-8 text-center">
        <Layers3 size={22} className="mx-auto text-[#94A3B8]" />
        <h2 className="mt-3 text-[13px] font-semibold text-[#273142]">No components for this item</h2>
        <p className="mt-1 text-[11px] text-[#7A8799]">Components are available for composite items.</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="p-5 pb-3">
        <SectionTitle title="Composite item contents" description={`Each ${item.baseUnit.toLowerCase()} is assembled from the following items.`} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="border-y border-[#E9EDF2] bg-[#FAFBFC] text-[10px] font-semibold uppercase tracking-wide text-[#7A8799]">
              <th className="px-5 py-3">Component</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-5 py-3 text-right">Quantity per {item.baseUnit.toLowerCase()}</th>
            </tr>
          </thead>
          <tbody>
            {item.components.map((component) => (
              <tr key={component.sku} className="border-b border-[#EEF1F5] last:border-0">
                <td className="px-5 py-3.5 text-[12px] font-medium text-[#273142]">{component.name}</td>
                <td className="px-4 py-3.5 text-[11px] text-[#64748B]">{component.sku}</td>
                <td className="px-5 py-3.5 text-right text-[12px] tabular-nums text-[#475569]">{component.quantity} {component.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function ActivityTab({ item }: { item: ItemMasterRecord }) {
  const entries = [
    { title: "Item details updated", text: "Pricing, stock settings, and product information were reviewed.", date: item.updatedAt, icon: ClipboardList },
    { title: "Stock received", text: `Inventory is available across ${item.locations.length} locations.`, date: "09 Oct 2026", icon: ArrowDownRight },
    { title: "Item created", text: `${item.name} was added to the item master.`, date: "18 Sep 2026", icon: Package },
  ];

  return (
    <Card className="p-5">
      <SectionTitle title="Recent activity" description="A quick history of changes and stock events for this record." />
      <ol className="space-y-1">
        {entries.map(({ title, text, date, icon: Icon }) => (
          <li key={title} className="flex gap-3 py-3 first:pt-0 last:pb-0">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]"><Icon size={14} /></span>
            <div className="min-w-0 flex-1 border-b border-[#EEF1F5] pb-3 last:border-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[12px] font-medium text-[#273142]">{title}</p>
                <time className="text-[10px] text-[#8993A4]">{date}</time>
              </div>
              <p className="mt-1 text-[11px] leading-5 text-[#64748B]">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function ItemListEntry({
  item,
  selected,
}: {
  item: ItemMasterRecord;
  selected: boolean;
}) {
  return (
    <Link
      href={`/inventory/items/${encodeURIComponent(item.id)}`}
      aria-current={selected ? "true" : undefined}
      className={`w-full rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0] ${
        selected ? "border-[#BFD3F8] bg-[#F2F7FF]" : "border-transparent hover:border-[#E8EDF3] hover:bg-[#FAFBFC]"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md ${selected ? "bg-white text-[#0B57D0]" : "bg-[#F1F4F8] text-[#64748B]"}`}>
          {item.kind === "composite" ? <Boxes size={15} /> : <Pill size={15} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block line-clamp-2 text-[12px] font-semibold leading-4 text-[#273142]">{item.name}</span>
          <span className="mt-1 block truncate text-[10px] text-[#7A8799]">{item.sku}</span>
          <span className="mt-2 flex items-center justify-between gap-2">
            <span className="truncate text-[10px] text-[#8993A4]">{item.category}</span>
            <span className={`shrink-0 text-[10px] font-medium ${item.onHand <= item.reorderLevel ? "text-[#B77908]" : "text-[#64748B]"}`}>{item.onHand} in stock</span>
          </span>
        </span>
        {selected && <ChevronRight size={14} className="mt-1 shrink-0 text-[#0B57D0]" />}
      </div>
    </Link>
  );
}

export function ItemMasterPage({ item }: { item: ItemMasterRecord }) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const selectedItem = item;
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const visibleItems = itemMasterRecords.filter((item) =>
    `${item.name} ${item.sku} ${item.category}`.toLocaleLowerCase().includes(normalizedSearch),
  );
  const selectedTabs = detailTabs.filter((tab) => tab.id !== "components" || selectedItem.kind === "composite");

  function renderActiveTab() {
    if (activeTab === "pricing") return <PricingTab item={selectedItem} />;
    if (activeTab === "inventory") return <InventoryTab item={selectedItem} />;
    if (activeTab === "compliance") return <ComplianceTab item={selectedItem} />;
    if (activeTab === "components") return <ComponentsTab item={selectedItem} />;
    if (activeTab === "activity") return <ActivityTab item={selectedItem} />;
    return <OverviewTab item={selectedItem} />;
  }

  return (
    <div className="min-w-0 space-y-3 text-[#273142]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#7A8799]">
            <Link href="/inventory/items" className="transition-colors hover:text-[#0B57D0]">Items &amp; SKUs</Link>
            <ChevronRight size={12} /><span className="text-[#475569]">Item details</span>
          </div>
          <h1 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[#1E293B]">Item details</h1>
          <p className="mt-1 text-[12px] text-[#64748B]">View product, pricing, stock, and compliance information.</p>
        </div>
      </header>

      <div className="grid min-w-0 gap-3 lg:h-[calc(100vh-174px)] lg:min-h-[560px] lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[310px_minmax(0,1fr)]">
        <Card className="flex min-h-[480px] min-w-0 flex-col overflow-hidden lg:min-h-0">
          <div className="border-b border-[#EEF1F5] p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[13px] font-semibold text-[#273142]">Item records</h2>
              <span className="rounded-full bg-[#F1F4F8] px-2 py-0.5 text-[10px] font-medium text-[#64748B]">{visibleItems.length}</span>
            </div>
            <label className="relative mt-3 block">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8993A4]" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, SKU or category"
                aria-label="Search item records"
                className="h-9 w-full rounded-md border border-[#E1E5EB] bg-[#FAFBFC] pl-9 pr-3 text-[11px] text-[#273142] outline-none transition focus:border-[#9AB9F1] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/10 placeholder:text-[#8993A4]"
              />
            </label>
          </div>
          <nav aria-label="Item master records" className="min-h-0 flex-1 overflow-y-auto p-2.5">
            {itemGroups.map(({ kind, label, icon: Icon }) => {
              const items = visibleItems.filter((item) => item.kind === kind);
              return (
                <section key={kind} aria-label={label} className="mb-3 last:mb-0">
                  <div className="flex items-center justify-between px-2 pb-1.5 pt-2">
                    <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8993A4]"><Icon size={12} />{label}</h3>
                    <span className="text-[10px] tabular-nums text-[#8993A4]">{items.length}</span>
                  </div>
                  {items.length > 0 ? (
                    <ul className="space-y-1">
                      {items.map((item) => (
                        <li key={item.id}>
                          <ItemListEntry item={item} selected={selectedItem.id === item.id} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-2 py-3 text-[11px] text-[#8993A4]">No matching {label.toLowerCase()}.</p>
                  )}
                </section>
              );
            })}
          </nav>
          <div className="flex items-center gap-2 border-t border-[#EEF1F5] bg-[#FAFBFC] px-4 py-3 text-[10px] text-[#7A8799]">
            <span className="size-1.5 rounded-full bg-[#22A05A]" /> Inventory records are up to date
          </div>
        </Card>

        <Card className="flex min-h-[580px] min-w-0 flex-col overflow-hidden lg:min-h-0">
          <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#0B57D0]">
                {selectedItem.kind === "composite" ? <Boxes size={20} /> : <Pill size={20} />}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[17px] font-semibold leading-6 text-[#1E293B]">{selectedItem.name}</h2>
                  <Badge variant="success" dot>Active</Badge>
                  <Badge variant="neutral" size="xs">{selectedItem.kind === "composite" ? "Composite item" : "Stock item"}</Badge>
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1"><Barcode size={12} />{selectedItem.sku}</span>
                  <span className="text-[#CBD5E1]">·</span><span>{selectedItem.category}</span>
                  <span className="text-[#CBD5E1]">·</span><span>{selectedItem.baseUnit}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 rounded-md bg-[#F8FAFC] px-2.5 py-1.5 text-[10px] text-[#7A8799]">
              <span>Updated</span><span className="font-medium text-[#475569]">{selectedItem.updatedAt}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-px border-y border-[#EEF1F5] bg-[#EEF1F5] sm:grid-cols-4">
            <div className="bg-white px-4 py-3"><p className="text-[10px] text-[#7A8799]">Selling price</p><p className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">{formatCurrency(selectedItem.sellingPrice)}</p></div>
            <div className="bg-white px-4 py-3"><p className="text-[10px] text-[#7A8799]">Purchase price</p><p className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">{formatCurrency(selectedItem.purchasePrice)}</p></div>
            <div className="bg-white px-4 py-3"><p className="text-[10px] text-[#7A8799]">Available stock</p><p className={`mt-1 inline-flex items-center gap-1 text-[13px] font-semibold tabular-nums ${selectedItem.onHand <= selectedItem.reorderLevel ? "text-[#B77908]" : "text-[#273142]"}`}>{selectedItem.onHand}{selectedItem.onHand <= selectedItem.reorderLevel ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}</p></div>
            <div className="bg-white px-4 py-3"><p className="text-[10px] text-[#7A8799]">GST</p><p className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">{selectedItem.gstRate}%</p></div>
          </div>

          <div role="tablist" aria-label="Item detail sections" className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#E9EDF2] px-3 pt-1 sm:px-4">
            {selectedTabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                id={`item-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                aria-controls="item-tab-panel"
                onClick={() => setActiveTab(id)}
                className={`flex h-11 shrink-0 items-center gap-1.5 border-b-2 px-2.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0B57D0] ${
                  activeTab === id ? "border-[#0B57D0] text-[#0B57D0]" : "border-transparent text-[#64748B] hover:text-[#273142]"
                }`}
              >
                <Icon size={14} />{label}
                {id === "components" && selectedItem.components && <span className={`rounded-full px-1.5 py-0.5 text-[9px] ${activeTab === id ? "bg-[#EEF4FF] text-[#0B57D0]" : "bg-[#F1F3F6] text-[#7A8799]"}`}>{selectedItem.components.length}</span>}
              </button>
            ))}
          </div>
          <div
            id="item-tab-panel"
            role="tabpanel"
            aria-labelledby={`item-tab-${activeTab}`}
            tabIndex={0}
            className="min-h-0 flex-1 overflow-y-auto bg-[#F8FAFC] p-3.5 outline-none sm:p-5"
          >
            {renderActiveTab()}
          </div>
        </Card>
      </div>
    </div>
  );
}
