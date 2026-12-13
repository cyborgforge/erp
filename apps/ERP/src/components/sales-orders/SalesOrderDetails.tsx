"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Check, Circle, Clock3, FileText, MapPin, Package, Printer, Truck, Wallet } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import { Card } from "@erp/ui/components/Card";
import { Separator } from "@erp/ui/components/Separator";
import { formatINR } from "@erp/ui/lib/format-currency";
import { salesOrders, type OrderStatus, type SalesOrder } from "@/data/sales-orders-mock";

type DetailTab = "overview" | "items" | "fulfillment" | "billing" | "activity";

const statusDisplay: Record<OrderStatus, { label: string; variant: BadgeVariant }> = {
  draft: { label: "Draft", variant: "neutral" },
  pending: { label: "Pending confirmation", variant: "warning" },
  confirmed: { label: "Confirmed", variant: "success" },
  processing: { label: "Processing", variant: "info" },
  shipped: { label: "Shipped", variant: "info" },
  delivered: { label: "Delivered", variant: "success" },
  cancelled: { label: "Cancelled", variant: "danger" },
};

const tabs: { id: DetailTab; label: string; icon: typeof FileText }[] = [
  { id: "overview", label: "Overview", icon: FileText },
  { id: "items", label: "Items", icon: Package },
  { id: "fulfillment", label: "Fulfillment", icon: Truck },
  { id: "billing", label: "Billing & payments", icon: Wallet },
  { id: "activity", label: "Activity", icon: Clock3 },
];

const orderSteps = ["Order placed", "Confirmed", "Processing", "Shipped", "Delivered"];
const productNames = ["Paracetamol 500 mg tablets", "Vitamin C 500 mg tablets", "ORS powder sachet"];
const skuCodes = ["PH-PCM-500", "PH-VTC-500", "PH-ORS-001"];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

function DetailField({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[11px] text-[#7A8799]">{label}</dt><dd className="mt-1 text-[13px] font-medium text-[#273142]">{value}</dd></div>;
}

function SectionHeading({ title, description }: { title: string; description?: string }) {
  return <div className="mb-4"><h2 className="text-[14px] font-semibold text-[#273142]">{title}</h2>{description && <p className="mt-1 text-[11px] text-[#7A8799]">{description}</p>}</div>;
}

function Overview({ order }: { order: SalesOrder }) {
  return <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
    <Card className="p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <SectionHeading title="Order information" description="Key details and fulfillment preferences for this order." />
      <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        <DetailField label="Order number" value={order.orderNumber} />
        <DetailField label="Order date" value={formatDate(order.orderDate)} />
        <DetailField label="Expected delivery" value={formatDate(order.expectedDate)} />
        <DetailField label="Order status" value={statusDisplay[order.status].label} />
        <DetailField label="Fulfillment warehouse" value={order.warehouse} />
        <DetailField label="Number of products" value={`${order.itemCount} items`} />
      </dl>
      <div className="mt-5 rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] p-3.5">
        <div className="flex items-start gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-[#64748B]" /><div><p className="text-[12px] font-medium text-[#334155]">Delivery destination</p><p className="mt-1 text-[11px] leading-5 text-[#7A8799]">Delivery address and contact details will appear here when the customer profile is connected.</p></div></div>
      </div>
    </Card>
    <Card className="p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <SectionHeading title="Customer" description="Account associated with this sales order." />
      <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-full bg-[#EEF4FF] text-[13px] font-semibold text-[#0B57D0]">{order.customer.split(" ").map((word) => word[0]).slice(0, 2).join("")}</span><div><p className="text-[13px] font-semibold text-[#273142]">{order.customer}</p><p className="mt-0.5 text-[11px] text-[#7A8799]">Customer account</p></div></div>
      <Separator className="my-4" />
      <dl className="space-y-4"><DetailField label="Warehouse" value={order.warehouse} /><DetailField label="Payment status" value={order.outstanding === 0 ? "Paid in full" : order.paymentAmount > 0 ? "Partially paid" : "Awaiting payment"} /></dl>
    </Card>
  </div>;
}

function Items({ order }: { order: SalesOrder }) {
  const quantities = [Math.max(1, Math.floor(order.itemCount / 4)), Math.max(1, Math.floor(order.itemCount / 3)), Math.max(1, order.itemCount - Math.floor(order.itemCount / 4) - Math.floor(order.itemCount / 3))];
  const totals = [Math.round(order.total * 0.36), Math.round(order.total * 0.29), order.total - Math.round(order.total * 0.36) - Math.round(order.total * 0.29)];
  return <Card className="overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
    <div className="flex flex-wrap items-start justify-between gap-3 p-5"><div><SectionHeading title="Order items" description="Sample item details for the Sales Order experiment." /></div><Badge variant="neutral" size="sm">{order.itemCount} total units</Badge></div>
    <div className="overflow-x-auto"><table className="w-full min-w-[720px] border-collapse text-left"><thead><tr className="border-y border-[#E9EDF2] bg-[#FAFBFC] text-[10px] font-semibold uppercase tracking-wide text-[#7A8799]"><th className="px-5 py-3">Product</th><th className="px-4 py-3">SKU</th><th className="px-4 py-3 text-right">Quantity</th><th className="px-4 py-3 text-right">Unit price</th><th className="px-5 py-3 text-right">Line total</th></tr></thead><tbody>{productNames.map((name, index) => <tr key={skuCodes[index]} className="border-b border-[#EEF1F5] last:border-0"><td className="px-5 py-4"><p className="text-[12px] font-medium text-[#273142]">{name}</p><p className="mt-1 text-[10px] text-[#8993A4]">Sample product</p></td><td className="px-4 py-4 text-[11px] text-[#64748B]">{skuCodes[index]}</td><td className="px-4 py-4 text-right text-[12px] tabular-nums text-[#475569]">{quantities[index]}</td><td className="px-4 py-4 text-right text-[12px] tabular-nums text-[#475569]">{formatINR(totals[index] / quantities[index])}</td><td className="px-5 py-4 text-right text-[12px] font-medium tabular-nums text-[#273142]">{formatINR(totals[index])}</td></tr>)}</tbody></table></div>
    <div className="flex justify-end bg-[#FAFBFC] px-5 py-4"><div className="w-full max-w-xs space-y-2"><div className="flex justify-between text-[11px] text-[#64748B]"><span>Subtotal</span><span>{formatINR(order.total)}</span></div><div className="flex justify-between text-[11px] text-[#64748B]"><span>Tax</span><span>Included</span></div><Separator /><div className="flex justify-between pt-1 text-[13px] font-semibold text-[#273142]"><span>Order total</span><span>{formatINR(order.total)}</span></div></div></div>
  </Card>;
}

function Fulfillment({ order }: { order: SalesOrder }) {
  const statusIndex = orderSteps.findIndex((step) => step.toLowerCase() === order.status);
  const currentIndex = order.status === "draft" ? -1 : order.status === "pending" ? 0 : order.status === "cancelled" ? 0 : statusIndex;
  return <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,1fr)]">
    <Card className="p-5"><SectionHeading title="Fulfillment progress" description="Track order preparation and delivery milestones." />{order.status === "cancelled" ? <div className="rounded-lg border border-[#FECACA] bg-[#FFF7F7] p-4 text-[12px] text-[#B91C1C]">This order has been cancelled.</div> : <ol className="space-y-0">{orderSteps.map((step, index) => { const done = index <= currentIndex; const current = index === currentIndex + 1; return <li key={step} className="relative flex gap-3 pb-6 last:pb-0"><span className={`relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${done ? "bg-[#E9F8EF] text-[#16834A]" : current ? "bg-[#EEF4FF] text-[#0B57D0]" : "bg-[#F1F3F6] text-[#94A3B8]"}`}>{done ? <Check size={13} /> : <Circle size={8} fill="currentColor" />}</span>{index < orderSteps.length - 1 && <span className={`absolute left-[11px] top-6 h-full w-px ${index < currentIndex ? "bg-[#9DD5B2]" : "bg-[#E5E9EF]"}`} />}<div><p className={`text-[12px] font-medium ${done || current ? "text-[#273142]" : "text-[#8993A4]"}`}>{step}</p><p className="mt-1 text-[10px] text-[#8993A4]">{done ? formatDate(order.orderDate) : current ? "In progress" : "Waiting"}</p></div></li>; })}</ol>}</Card>
    <Card className="p-5"><SectionHeading title="Delivery details" /><dl className="space-y-4"><DetailField label="Warehouse" value={order.warehouse} /><DetailField label="Expected delivery" value={formatDate(order.expectedDate)} /><DetailField label="Shipment reference" value="Not assigned" /></dl><div className="mt-5 flex items-start gap-2 rounded-lg bg-[#F8FAFC] p-3 text-[11px] leading-5 text-[#64748B]"><Truck size={14} className="mt-0.5 shrink-0" />Shipment and carrier information will appear here once the order is dispatched.</div></Card>
  </div>;
}

function Billing({ order }: { order: SalesOrder }) {
  return <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-3"><Metric label="Order total" value={formatINR(order.total)} /><Metric label="Payments received" value={formatINR(order.paymentAmount)} /><Metric label="Outstanding balance" value={formatINR(order.outstanding)} highlight={order.outstanding > 0} /></div>
    <Card className="overflow-hidden"><div className="flex items-center justify-between gap-3 p-5"><div><SectionHeading title="Billing status" description="Invoice and payment summary for this order." /></div><Badge variant={order.isBilled ? "success" : "neutral"}>{order.isBilled ? "Billed" : "Not billed"}</Badge></div><Separator /><div className="grid gap-5 p-5 sm:grid-cols-3"><DetailField label="Invoice reference" value={order.isBilled ? `INV-${order.orderNumber.slice(-4)}` : "Not generated"} /><DetailField label="Payment terms" value="As agreed with customer" /><DetailField label="Balance status" value={order.outstanding === 0 ? "Settled" : "Payment due"} /></div></Card>
    <Card className="overflow-hidden"><div className="p-5"><SectionHeading title="Payments received" description="Recorded payment transactions." /></div>{order.paymentAmount > 0 ? <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF1F5] px-5 py-4"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-full bg-[#EDF8F1] text-[#16834A]"><Wallet size={15} /></span><div><p className="text-[12px] font-medium text-[#273142]">Payment received</p><p className="mt-1 text-[10px] text-[#8993A4]">{formatDate(order.orderDate)} · Sample transaction</p></div></div><span className="text-[13px] font-semibold tabular-nums text-[#16834A]">+{formatINR(order.paymentAmount)}</span></div> : <p className="border-t border-[#EEF1F5] px-5 py-6 text-center text-[12px] text-[#7A8799]">No payments have been recorded for this order.</p>}</Card>
  </div>;
}

function Metric({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return <Card className="p-4"><p className="text-[11px] text-[#7A8799]">{label}</p><p className={`mt-2 text-[18px] font-semibold tabular-nums ${highlight ? "text-[#B45309]" : "text-[#273142]"}`}>{value}</p></Card>;
}

function Activity({ order }: { order: SalesOrder }) {
  const entries = [
    { title: "Order created", detail: `Order ${order.orderNumber} was created for ${order.customer}.`, date: order.orderDate },
    ...(order.status !== "draft" ? [{ title: "Order status updated", detail: `Current status: ${statusDisplay[order.status].label}.`, date: order.orderDate }] : []),
    ...(order.paymentAmount > 0 ? [{ title: "Payment recorded", detail: `${formatINR(order.paymentAmount)} payment recorded against this order.`, date: order.orderDate }] : []),
  ];
  return <Card className="p-5"><SectionHeading title="Order activity" description="A timeline of important changes to this order." /><ol className="space-y-5">{entries.map((entry, index) => <li key={`${entry.title}-${index}`} className="flex gap-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">{index === 0 ? <FileText size={14} /> : index === 1 ? <Clock3 size={14} /> : <Wallet size={14} />}</span><div className="min-w-0 flex-1 border-b border-[#EEF1F5] pb-4 last:border-0"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[12px] font-medium text-[#273142]">{entry.title}</p><time className="text-[10px] text-[#8993A4]">{formatDate(entry.date)}</time></div><p className="mt-1 text-[11px] leading-5 text-[#64748B]">{entry.detail}</p></div></li>)}</ol></Card>;
}

export function SalesOrderDetails({ orderNumber }: { orderNumber: string }) {
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const router = useRouter();
  const order = salesOrders.find((item) => item.orderNumber === orderNumber);
  if (!order) return <div className="mx-auto max-w-3xl p-8 text-center"><h1 className="text-[18px] font-semibold text-[#273142]">Sales order not found</h1><p className="mt-2 text-[12px] text-[#64748B]">The requested order could not be found in the experiment data.</p><Link href="/experiment/sales-order" className="mt-4 inline-flex text-[12px] font-medium text-[#0B57D0] hover:underline">Back to Sales Orders</Link></div>;
  const status = statusDisplay[order.status];

  return <div className="mx-auto min-w-0 max-w-[1440px] space-y-4 pb-24 text-[#273142]">
    <Link href="/experiment/sales-order" className="inline-flex items-center gap-2 text-[12px] font-medium text-[#64748B] transition-colors hover:text-[#0B57D0]"><ArrowLeft size={14} />Back to Sales Orders</Link>
    <Card className="p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex flex-wrap items-center gap-2.5"><h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#1E293B]">{order.orderNumber}</h1><Badge variant={status.variant} dot>{status.label}</Badge></div><p className="mt-2 text-[12px] text-[#64748B]">{order.customer}<span className="mx-2 text-[#CBD5E1]">·</span>Created {formatDate(order.orderDate)}</p></div><div className="flex flex-wrap items-center gap-2"><span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E8EDF3] bg-[#FAFBFC] px-2.5 text-[11px] text-[#64748B]"><CalendarDays size={13} />Expected {formatDate(order.expectedDate)}</span><span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E8EDF3] bg-[#FAFBFC] px-2.5 text-[11px] text-[#64748B]"><Package size={13} />{order.itemCount} items</span></div></div>
    </Card>
    <div className="grid gap-3 sm:grid-cols-3"><Metric label="Order total" value={formatINR(order.total)} /><Metric label="Payments received" value={formatINR(order.paymentAmount)} /><Metric label="Outstanding balance" value={formatINR(order.outstanding)} highlight={order.outstanding > 0} /></div>
    <Card className="overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div role="tablist" aria-label="Sales order details" className="flex min-w-0 gap-1 overflow-x-auto border-b border-[#E9EDF2] px-3 pt-1 sm:px-5">{tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={activeTab === id} onClick={() => setActiveTab(id)} className={`flex h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-[11px] font-medium transition-colors ${activeTab === id ? "border-[#0B57D0] text-[#0B57D0]" : "border-transparent text-[#64748B] hover:text-[#273142]"}`}><Icon size={14} />{label}{id === "items" && <span className={`rounded-full px-1.5 py-0.5 text-[9px] ${activeTab === id ? "bg-[#EEF4FF] text-[#0B57D0]" : "bg-[#F1F3F6] text-[#7A8799]"}`}>{order.itemCount}</span>}</button>)}</div>
      <div role="tabpanel" className="min-w-0 bg-[#F8FAFC] p-4 sm:p-5">{activeTab === "overview" ? <Overview order={order} /> : activeTab === "items" ? <Items order={order} /> : activeTab === "fulfillment" ? <Fulfillment order={order} /> : activeTab === "billing" ? <Billing order={order} /> : <Activity order={order} />}</div>
    </Card>
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E1E5EB] bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] backdrop-blur sm:px-6"><div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3"><p className="hidden text-[11px] text-[#64748B] sm:block"><span className="font-medium text-[#273142]">{order.orderNumber}</span><span className="mx-2 text-[#CBD5E1]">·</span>{status.label}</p><div className="ml-auto flex flex-wrap items-center gap-2"><Button variant="outline" size="xs" height={30} paddingX={9} label="Back to orders" onClick={() => router.push("/experiment/sales-order")} /><Button variant="primary" size="xs" height={30} paddingX={11} leftIcon={<Printer size={13} />} label="Print order" onClick={() => window.print()} /></div></div></div>
  </div>;
}
