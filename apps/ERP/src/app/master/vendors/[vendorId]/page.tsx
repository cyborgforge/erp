"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Activity, Building2, CreditCard, MapPin, Phone, ReceiptText, Truck } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import { Card } from "@erp/ui/components/Card";
import { formatINR } from "@erp/ui/lib/format-currency";
import { MasterDetailLayout, type MasterDetailTab } from "@/components/master/MasterDetailLayout";
import { initialVendors } from "@/data/vendors";
import type { VendorRecord } from "@/types/master";

type VendorTab = "overview" | "contact" | "compliance" | "activity";

const tabs: MasterDetailTab[] = [
  { id: "overview", label: "Overview", icon: <Building2 size={14} /> },
  { id: "contact", label: "Contact & address", icon: <MapPin size={14} /> },
  { id: "compliance", label: "Tax & payment", icon: <CreditCard size={14} /> },
  { id: "activity", label: "Activity", icon: <Activity size={14} /> },
];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div className="min-w-0"><dt className="text-[10px] text-[#7A8799]">{label}</dt><dd className="mt-1 break-words text-[12px] font-medium text-[#273142]">{children || "—"}</dd></div>;
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return <Card className="p-4 sm:p-5"><div className="mb-4"><h2 className="text-[13px] font-semibold text-[#273142]">{title}</h2>{description && <p className="mt-1 text-[10px] leading-4 text-[#7A8799]">{description}</p>}</div>{children}</Card>;
}

function VendorOverview({ vendor }: { vendor: VendorRecord }) {
  return <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-3">
      <Card className="p-4"><p className="text-[10px] text-[#7A8799]">Outstanding payable</p><p className="mt-1.5 text-[17px] font-semibold tabular-nums text-[#273142]">{formatINR(vendor.outstandingAmount)}</p></Card>
      <Card className="p-4"><p className="text-[10px] text-[#7A8799]">Vendor group</p><p className="mt-1.5 text-[17px] font-semibold text-[#273142]">{vendor.vendorGroup}</p></Card>
      <Card className="p-4"><p className="text-[10px] text-[#7A8799]">Payment terms</p><p className="mt-1.5 text-[17px] font-semibold text-[#273142]">{vendor.paymentTerms}</p></Card>
    </div>
    <div className="grid gap-4 xl:grid-cols-2">
      <Section title="Vendor profile" description="Supplier identity and account classification.">
        <dl className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <Field label="Vendor name">{vendor.vendorName}</Field>
          <Field label="Vendor code"><span className="font-mono">{vendor.vendorCode}</span></Field>
          <Field label="Vendor group">{vendor.vendorGroup}</Field>
          <Field label="Account status"><Badge variant={vendor.status === "Active" ? "success" : "neutral"} size="xs" dot>{vendor.status}</Badge></Field>
          <Field label="Contact person">{vendor.contactPerson}</Field>
          <Field label="Payment terms">{vendor.paymentTerms}</Field>
        </dl>
      </Section>
      <Section title="Payables snapshot" description="Current payable balance recorded against this vendor.">
        <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-[#FFF6E5] text-[#A16207]"><ReceiptText size={17} /></span><div><strong className="text-[20px] font-semibold tabular-nums text-[#273142]">{formatINR(vendor.outstandingAmount)}</strong><p className="mt-0.5 text-[10px] text-[#7A8799]">Outstanding balance</p></div></div>
      </Section>
    </div>
  </div>;
}

function VendorContact({ vendor }: { vendor: VendorRecord }) {
  return <div className="grid gap-4 xl:grid-cols-2">
    <Section title="Contact details" description="Primary contact information for purchasing and accounts.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field label="Contact person">{vendor.contactPerson}</Field>
        <Field label="Mobile number"><a href={`tel:${vendor.mobileNumber}`} className="inline-flex items-center gap-2 text-[#0B57D0] hover:underline"><Phone size={13} />{vendor.mobileNumber}</a></Field>
        <Field label="Email"><a href={`mailto:${vendor.email}`} className="text-[#0B57D0] hover:underline">{vendor.email}</a></Field>
      </dl>
    </Section>
    <Section title="Business address" description="Registered vendor and dispatch address.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field label="Street address">{vendor.address}</Field>
        <Field label="City">{vendor.city}</Field>
        <Field label="State">{vendor.state}</Field>
      </dl>
    </Section>
  </div>;
}

function VendorCompliance({ vendor }: { vendor: VendorRecord }) {
  return <div className="grid gap-4 xl:grid-cols-2">
    <Section title="Tax registration" description="Tax identifiers and registration information.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field label="GSTIN"><span className="font-mono">{vendor.gstin}</span></Field>
        <Field label="Registration state">{vendor.state}</Field>
        <Field label="Vendor category">{vendor.vendorGroup}</Field>
      </dl>
    </Section>
    <Section title="Payment configuration" description="Default terms and outstanding balance for this vendor.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field label="Payment terms">{vendor.paymentTerms}</Field>
        <Field label="Outstanding payable">{formatINR(vendor.outstandingAmount)}</Field>
        <Field label="Account status">{vendor.status}</Field>
      </dl>
    </Section>
  </div>;
}

function VendorActivity() {
  return <Card className="flex min-h-52 flex-col items-center justify-center p-8 text-center">
    <span className="grid size-10 place-items-center rounded-full bg-[#F1F5F9] text-[#64748B]"><Truck size={17} /></span>
    <h2 className="mt-3 text-[13px] font-semibold text-[#273142]">No activity to show</h2>
    <p className="mt-1 max-w-sm text-[11px] leading-5 text-[#7A8799]">Purchase orders, invoices, receipts, and account updates associated with this vendor will appear here.</p>
  </Card>;
}

export default function VendorDetailPage() {
  const params = useParams<{ vendorId: string }>();
  const [activeTab, setActiveTab] = useState<VendorTab>("overview");
  const [storedVendor, setStoredVendor] = useState<VendorRecord | null>(null);
  const [storageLoaded, setStorageLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(`erp-master-vendor-${params.vendorId}`);
      if (saved) {
        const parsed = JSON.parse(saved) as VendorRecord;
        if (parsed.id === params.vendorId) setStoredVendor(parsed);
      }
    } catch {
      // Fall back to the bundled vendor records.
    } finally {
      setStorageLoaded(true);
    }
  }, [params.vendorId]);

  const vendor = storedVendor?.id === params.vendorId
    ? storedVendor
    : initialVendors.find((record) => record.id === params.vendorId || record.vendorCode === params.vendorId);

  if (!vendor) {
    if (!storageLoaded) return <div className="rounded-xl border border-[#E6EAF0] bg-white p-8 text-center text-[11px] text-[#64748B]">Loading vendor…</div>;
    return <div className="mx-auto max-w-xl rounded-xl border border-[#E6EAF0] bg-white p-8 text-center"><h1 className="text-[16px] font-semibold text-[#273142]">Vendor not found</h1><p className="mt-2 text-[11px] text-[#64748B]">This vendor is not available in the current master data.</p><Link href="/master/vendors" className="mt-4 inline-flex text-[11px] font-medium text-[#0B57D0] hover:underline">Back to Vendor Master</Link></div>;
  }

  const content = activeTab === "overview"
    ? <VendorOverview vendor={vendor} />
    : activeTab === "contact"
      ? <VendorContact vendor={vendor} />
      : activeTab === "compliance"
        ? <VendorCompliance vendor={vendor} />
        : <VendorActivity />;

  return <MasterDetailLayout
    title={vendor.vendorName}
    eyebrow={vendor.vendorGroup}
    subtitle={`${vendor.vendorCode} · ${vendor.city}, ${vendor.state}`}
    backHref="/master/vendors"
    backLabel="Back to Vendor Master"
    actions={<Badge variant={vendor.status === "Active" ? "success" : "neutral"} size="sm" dot>{vendor.status}</Badge>}
    tabs={tabs}
    activeTab={activeTab}
    onTabChange={(tabId) => setActiveTab(tabId as VendorTab)}
  >{content}</MasterDetailLayout>;
}
