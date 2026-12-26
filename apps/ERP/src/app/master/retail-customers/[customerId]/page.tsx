"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Activity, MapPin, Phone, ShieldCheck, Star, UserRound } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import { Card } from "@erp/ui/components/Card";
import { formatINR } from "@erp/ui/lib/format-currency";
import { MasterDetailLayout, type MasterDetailTab } from "@/components/master/MasterDetailLayout";
import { initialRetailCustomers } from "@/data/retail-customers";
import type { RetailCustomerRecord } from "@/types/master";

type RetailCustomerTab = "overview" | "contact" | "registration" | "activity";

const tabs: MasterDetailTab[] = [
  { id: "overview", label: "Overview", icon: <UserRound size={14} /> },
  { id: "contact", label: "Contact & address", icon: <MapPin size={14} /> },
  { id: "registration", label: "Tax & registration", icon: <ShieldCheck size={14} /> },
  { id: "activity", label: "Loyalty & activity", icon: <Star size={14} /> },
];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div className="min-w-0"><dt className="text-[10px] text-[#7A8799]">{label}</dt><dd className="mt-1 break-words text-[12px] font-medium text-[#273142]">{children || "—"}</dd></div>;
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return <Card className="p-4 sm:p-5"><div className="mb-4"><h2 className="text-[13px] font-semibold text-[#273142]">{title}</h2>{description && <p className="mt-1 text-[10px] leading-4 text-[#7A8799]">{description}</p>}</div>{children}</Card>;
}

function RetailOverview({ customer }: { customer: RetailCustomerRecord }) {
  return <div className="space-y-4">
    <Section title="Customer profile" description="Retail customer identifiers and account settings.">
      <dl className="grid gap-x-5 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Customer name">{customer.customerName}</Field>
        <Field label="Customer code"><span className="font-mono">{customer.customerCode}</span></Field>
        <Field label="Customer type">{customer.customerType}</Field>
        <Field label="Account status"><Badge variant={customer.status === "Active" ? "success" : "neutral"} size="xs" dot>{customer.status}</Badge></Field>
        <Field label="Credit limit">{formatINR(customer.creditLimit)}</Field>
        <Field label="Loyalty points">{customer.loyaltyPoints.toLocaleString("en-IN")}</Field>
      </dl>
    </Section>
  </div>;
}

function RetailContact({ customer }: { customer: RetailCustomerRecord }) {
  return <div className="grid gap-4 xl:grid-cols-2">
    <Section title="Contact details" description="Primary contact information for this customer.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field label="Contact name"><span className="inline-flex items-center gap-2"><UserRound size={13} className="text-[#7A8799]" />{customer.customerName}</span></Field>
        <Field label="Mobile number"><a href={`tel:${customer.mobileNumber}`} className="inline-flex items-center gap-2 text-[#0B57D0] hover:underline"><Phone size={13} />{customer.mobileNumber}</a></Field>
        <Field label="Email"><a href={`mailto:${customer.email}`} className="text-[#0B57D0] hover:underline">{customer.email}</a></Field>
      </dl>
    </Section>
    <Section title="Address" description="Registered billing and delivery address.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field label="Street address">{customer.address}</Field>
        <Field label="City">{customer.city}</Field>
        <Field label="State">{customer.state}</Field>
      </dl>
    </Section>
  </div>;
}

function RetailRegistration({ customer }: { customer: RetailCustomerRecord }) {
  return <div className="grid gap-4 xl:grid-cols-2">
    <Section title="Tax registration" description="GST registration information recorded for this customer.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field label="Registration status"><Badge variant={customer.registrationStatus === "Registered" ? "success" : customer.registrationStatus === "Composition" ? "info" : "neutral"} size="xs">{customer.registrationStatus}</Badge></Field>
        <Field label="GSTIN"><span className="font-mono">{customer.gstin}</span></Field>
      </dl>
    </Section>
    <Section title="Account classification" description="Customer category used for billing and reporting.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field label="Customer type">{customer.customerType}</Field>
        <Field label="Account status">{customer.status}</Field>
        <Field label="State of registration">{customer.state}</Field>
      </dl>
    </Section>
  </div>;
}

function RetailActivity({ customer }: { customer: RetailCustomerRecord }) {
  return <div className="grid gap-4 xl:grid-cols-2">
    <Section title="Loyalty balance" description="Points balance currently stored on the customer master record.">
      <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-[#FFF6E5] text-[#B77908]"><Star size={17} /></span><div><strong className="text-[20px] font-semibold tabular-nums text-[#273142]">{customer.loyaltyPoints.toLocaleString("en-IN")}</strong><p className="mt-0.5 text-[10px] text-[#7A8799]">Available points</p></div></div>
    </Section>
    <Section title="Recent activity" description="Customer transactions and account changes will appear here.">
      <div className="flex min-h-20 items-center gap-3 text-[11px] text-[#7A8799]"><Activity size={16} />No activity records are available in this sample.</div>
    </Section>
  </div>;
}

export default function RetailCustomerDetailPage() {
  const params = useParams<{ customerId: string }>();
  const [activeTab, setActiveTab] = useState<RetailCustomerTab>("overview");
  const [storedCustomer, setStoredCustomer] = useState<RetailCustomerRecord | null>(null);
  const [storageLoaded, setStorageLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(`erp-master-retail-customer-${params.customerId}`);
      if (saved) {
        const parsed = JSON.parse(saved) as RetailCustomerRecord;
        if (parsed.id === params.customerId) setStoredCustomer(parsed);
      }
    } catch {
      // Fall back to the bundled retail customer records.
    } finally {
      setStorageLoaded(true);
    }
  }, [params.customerId]);

  const customer = storedCustomer?.id === params.customerId
    ? storedCustomer
    : initialRetailCustomers.find((record) => record.id === params.customerId || record.customerCode === params.customerId);

  if (!customer) {
    if (!storageLoaded) return <div className="rounded-xl border border-[#E6EAF0] bg-white p-8 text-center text-[11px] text-[#64748B]">Loading retail customer…</div>;
    return <div className="mx-auto max-w-xl rounded-xl border border-[#E6EAF0] bg-white p-8 text-center"><h1 className="text-[16px] font-semibold text-[#273142]">Retail customer not found</h1><p className="mt-2 text-[11px] text-[#64748B]">This retail customer is not available in the current master data.</p><Link href="/master/retail-customers" className="mt-4 inline-flex text-[11px] font-medium text-[#0B57D0] hover:underline">Back to Retail Customer Master</Link></div>;
  }

  const content = activeTab === "overview"
    ? <RetailOverview customer={customer} />
    : activeTab === "contact"
      ? <RetailContact customer={customer} />
      : activeTab === "registration"
        ? <RetailRegistration customer={customer} />
        : <RetailActivity customer={customer} />;

  return <MasterDetailLayout
    title={customer.customerName}
    eyebrow={`${customer.customerType} customer`}
    subtitle={`${customer.customerCode} · ${customer.city}, ${customer.state}`}
    backHref="/master/retail-customers"
    backLabel="Back to Retail Customer Master"
    actions={<Badge variant={customer.status === "Active" ? "success" : "neutral"} size="sm" dot>{customer.status}</Badge>}
    headerDetails={<dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
      <div><dt className="text-[10px] text-[#7A8799]">Customer type</dt><dd className="mt-1 text-[12px] font-medium text-[#273142]">{customer.customerType}</dd></div>
      <div><dt className="text-[10px] text-[#7A8799]">Credit limit</dt><dd className="mt-1 text-[12px] font-semibold tabular-nums text-[#273142]">{formatINR(customer.creditLimit)}</dd></div>
      <div><dt className="text-[10px] text-[#7A8799]">Loyalty points</dt><dd className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-semibold tabular-nums text-[#273142]"><Star size={12} className="text-[#B77908]" />{customer.loyaltyPoints.toLocaleString("en-IN")}</dd></div>
      <div><dt className="text-[10px] text-[#7A8799]">Mobile number</dt><dd className="mt-1"><a href={`tel:${customer.mobileNumber}`} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0B57D0] hover:underline"><Phone size={12} />{customer.mobileNumber}</a></dd></div>
    </dl>}
    tabs={tabs}
    activeTab={activeTab}
    onTabChange={(tabId) => setActiveTab(tabId as RetailCustomerTab)}
  >{content}</MasterDetailLayout>;
}
