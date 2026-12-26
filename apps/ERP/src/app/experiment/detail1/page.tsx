"use client";

import { useState, type ReactNode } from "react";
import { Activity as ActivityIcon, Building2, CalendarDays, Check, Download, FilePlus2, Package, Pencil, Printer, Truck } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import { Card } from "@erp/ui/components/Card";
import { formatINR } from "@erp/ui/lib/format-currency";
import { MasterDetailLayout, type MasterDetailTab } from "@/components/master/MasterDetailLayout";

type DetailTab = "items" | "fulfillment" | "activity";

const tabs: MasterDetailTab[] = [
  { id: "items", label: "Items & pricing", icon: <Package size={14} /> },
  { id: "fulfillment", label: "Fulfillment", icon: <Truck size={14} /> },
  { id: "activity", label: "Activity", icon: <ActivityIcon size={14} /> },
];

const items = [
  { code: "PH-PCM-500", name: "Paracetamol 500 mg tablets", detail: "15 tablets / strip", quantity: 24, rate: 42, tax: 5 },
  { code: "PH-VTC-500", name: "Vitamin C 500 mg tablets", detail: "10 tablets / strip", quantity: 12, rate: 68, tax: 12 },
  { code: "PH-ORS-001", name: "ORS powder sachet", detail: "Single sachet", quantity: 30, rate: 18, tax: 5 },
];

function Panel({ title, description, children, className = "" }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return <Card className={`p-4 sm:p-5 ${className}`}><div className="mb-4"><h2 className="text-[13px] font-semibold text-[#273142]">{title}</h2>{description && <p className="mt-1 text-[10px] leading-4 text-[#7A8799]">{description}</p>}</div>{children}</Card>;
}

function Info({ label, children }: { label: string; children: ReactNode }) {
  return <div className="min-w-0"><dt className="text-[10px] text-[#7A8799]">{label}</dt><dd className="mt-1 break-words text-[12px] font-medium text-[#273142]">{children}</dd></div>;
}

function HeaderOverviewDetails() {
  return <div className="mt-6 grid gap-4 xl:grid-cols-2">
      <Panel title="Customer" description="Account and delivery destination for this order.">
        <div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#EEF4FF] text-[#0B57D0]"><Building2 size={16} /></span><div><p className="text-[12px] font-semibold text-[#273142]">Green Cross Pharmacy</p><p className="mt-1 text-[10px] text-[#7A8799]">CUS-00218 · Retail pharmacy</p></div></div>
        <dl className="mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2"><Info label="Contact">Anita Sharma</Info><Info label="Phone">+91 98765 43210</Info><Info label="Billing address">18 MG Road, Indiranagar</Info><Info label="City & state">Bengaluru, Karnataka</Info></dl>
      </Panel>
      <Panel title="Order information" description="Dates, ownership, and commercial terms.">
        <dl className="grid gap-x-5 gap-y-4 sm:grid-cols-2"><Info label="Order date">18 Dec 2026</Info><Info label="Expected delivery">20 Dec 2026</Info><Info label="Sales representative">Rohan Mehta</Info><Info label="Payment terms">Due on delivery</Info><Info label="Warehouse">Bengaluru Central</Info><Info label="Reference">PO-GCP-8821</Info></dl>
      </Panel>
  </div>;
}

function Items() {
  return <Panel title="Order items" description="Products, quantities, and prices captured on this sales order." className="p-0">
    <div className="mb-4 flex items-center justify-between px-4 pt-4 sm:px-5 sm:pt-5"><span className="text-[10px] text-[#7A8799]">3 line items · 66 units</span><Badge variant="info" size="xs">Prices include GST</Badge></div>
    <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left"><thead className="border-y border-[#E8EDF3] bg-[#F8FAFC] text-[10px] text-[#7A8799]"><tr><th className="px-5 py-2.5 font-medium">Item</th><th className="px-4 py-2.5 font-medium">Qty</th><th className="px-4 py-2.5 font-medium">Rate</th><th className="px-4 py-2.5 font-medium">Tax</th><th className="px-5 py-2.5 text-right font-medium">Amount</th></tr></thead><tbody className="divide-y divide-[#EEF1F5]">{items.map((item) => <tr key={item.code}><td className="px-5 py-3"><p className="text-[11px] font-medium text-[#273142]">{item.name}</p><p className="mt-0.5 text-[9px] text-[#7A8799]">{item.code} · {item.detail}</p></td><td className="px-4 py-3 text-[11px] tabular-nums text-[#273142]">{item.quantity}</td><td className="px-4 py-3 text-[11px] tabular-nums text-[#273142]">{formatINR(item.rate)}</td><td className="px-4 py-3 text-[11px] text-[#64748B]">{item.tax}%</td><td className="px-5 py-3 text-right text-[11px] font-medium tabular-nums text-[#273142]">{formatINR(item.rate * item.quantity)}</td></tr>)}</tbody></table></div>
    <div className="ml-auto grid max-w-sm gap-2 p-5 text-[11px]"><div className="flex justify-between text-[#64748B]"><span>Subtotal</span><span className="tabular-nums">{formatINR(2688)}</span></div><div className="flex justify-between text-[#64748B]"><span>GST</span><span className="tabular-nums">{formatINR(120)}</span></div><div className="flex justify-between border-t border-[#E8EDF3] pt-2 font-semibold text-[#273142]"><span>Order total</span><span className="tabular-nums">{formatINR(2808)}</span></div></div>
  </Panel>;
}

function Fulfillment() {
  return <div className="grid gap-4 xl:grid-cols-2"><Panel title="Delivery details" description="Where and how this order will be delivered."><dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2"><Info label="Delivery address">18 MG Road, Indiranagar</Info><Info label="City / postal code">Bengaluru · 560038</Info><Info label="Warehouse">Bengaluru Central</Info><Info label="Delivery method">Company vehicle</Info><Info label="Expected date">20 Dec 2026</Info><Info label="Assigned driver">To be assigned</Info></dl></Panel><Panel title="Fulfillment checklist" description="Current warehouse processing state."><div className="space-y-4">{[{ label: "Order confirmed", done: true }, { label: "Stock allocated", done: true }, { label: "Picking and packing", done: false }, { label: "Dispatch and delivery", done: false }].map((row) => <div key={row.label} className="flex items-center gap-3"><span className={`grid size-5 place-items-center rounded-full ${row.done ? "bg-[#EAF7EF] text-[#16834A]" : "border border-[#DDE2E8] text-transparent"}`}>{row.done && <Check size={12} />}</span><span className={`text-[11px] ${row.done ? "text-[#273142]" : "text-[#7A8799]"}`}>{row.label}</span>{row.done && <span className="ml-auto text-[9px] text-[#94A3B8]">Complete</span>}</div>)}</div></Panel></div>;
}

function Activity() {
  const events = [{ date: "18 Dec 2026 · 10:24", title: "Order confirmed", detail: "Order confirmed by Rohan Mehta." }, { date: "18 Dec 2026 · 10:18", title: "Payment recorded", detail: `${formatINR(1500)} received via UPI.` }, { date: "18 Dec 2026 · 09:52", title: "Order created", detail: "Sales order created for Green Cross Pharmacy." }];
  return <Panel title="Order activity" description="A record of updates made to this sales order."><ol className="space-y-0">{events.map((event, index) => <li key={event.title} className="flex gap-3"><div className="flex flex-col items-center"><span className={`mt-1 size-2.5 rounded-full ${index === 0 ? "bg-[#0B57D0]" : "bg-[#CBD5E1]"}`} />{index < events.length - 1 && <span className="my-1 min-h-8 w-px bg-[#E2E8F0]" />}</div><div className="pb-3"><p className="text-[11px] font-medium text-[#273142]">{event.title}</p><p className="mt-0.5 text-[10px] text-[#64748B]">{event.detail}</p><p className="mt-1 text-[9px] text-[#94A3B8]">{event.date}</p></div></li>)}</ol></Panel>;
}

export default function Detail1Page() {
  const [activeTab, setActiveTab] = useState<DetailTab>("items");
  const content = activeTab === "items" ? <Items /> : activeTab === "fulfillment" ? <Fulfillment /> : <Activity />;

  return <MasterDetailLayout
    title="Sales Order SO-2026-0184"
    eyebrow="Sales order"
    subtitle="Green Cross Pharmacy · Created 18 Dec 2026"
    backHref="/experiment/sales-order"
    backLabel="Back to Sales Orders"
    actions={<><Badge variant="success" size="sm" dot>Confirmed</Badge><Badge variant="warning" size="sm">Partially paid</Badge></>}
    headerDetails={<><dl className="grid grid-cols-2 gap-x-6 gap-y-3"><Info label="Customer">Green Cross Pharmacy</Info><Info label="Order date"><span className="inline-flex items-center gap-1.5"><CalendarDays size={12} className="text-[#7A8799]" />18 Dec 2026</span></Info><Info label="Expected delivery"><span className="inline-flex items-center gap-1.5"><Truck size={12} className="text-[#7A8799]" />20 Dec 2026</span></Info><Info label="Order total">{formatINR(2808)}</Info></dl><HeaderOverviewDetails /></>}
    stats={<>
      <Card className="p-4"><p className="text-[10px] text-[#7A8799]">Order total</p><p className="mt-1.5 text-[17px] font-semibold tabular-nums text-[#273142]">{formatINR(2808)}</p><p className="mt-1 text-[10px] text-[#7A8799]">Including tax</p></Card>
      <Card className="p-4"><p className="text-[10px] text-[#7A8799]">Payment received</p><p className="mt-1.5 text-[17px] font-semibold tabular-nums text-[#16834A]">{formatINR(1500)}</p><p className="mt-1 text-[10px] text-[#7A8799]">Partial payment</p></Card>
      <Card className="p-4"><p className="text-[10px] text-[#7A8799]">Balance due</p><p className="mt-1.5 text-[17px] font-semibold tabular-nums text-[#273142]">{formatINR(1308)}</p><p className="mt-1 text-[10px] text-[#7A8799]">Due on delivery</p></Card>
      <Card className="p-4"><p className="text-[10px] text-[#7A8799]">Items</p><p className="mt-1.5 text-[17px] font-semibold tabular-nums text-[#273142]">3</p><p className="mt-1 text-[10px] text-[#7A8799]">66 units total</p></Card>
    </>}
    pageActions={<>
      <Button variant="primary" size="sm" leftIcon={<Pencil size={14} />} label="Edit order" />
      <Button variant="outline" size="sm" leftIcon={<Printer size={14} />} label="Print" onClick={() => window.print()} />
      <Button variant="outline" size="sm" leftIcon={<FilePlus2 size={14} />} label="Create invoice" />
      <Button variant="outline" size="sm" leftIcon={<Download size={14} />} label="Export" />
    </>}
    tabs={tabs}
    activeTab={activeTab}
    onTabChange={(tabId) => setActiveTab(tabId as DetailTab)}
  >{content}</MasterDetailLayout>;
}
