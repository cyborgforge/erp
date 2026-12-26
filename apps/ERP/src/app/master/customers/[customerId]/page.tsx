"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Activity, Building2, CreditCard, MapPin, Phone, UserRound } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import { Card } from "@erp/ui/components/Card";
import { formatINR } from "@erp/ui/lib/format-currency";
import { MasterDetailLayout, type MasterDetailTab } from "@/components/master/MasterDetailLayout";
import { initialCustomers } from "@/data/customers";
import type { CustomerRecord } from "@/types/master";

type CustomerTab = "overview" | "contact" | "credit" | "activity";

const tabs: MasterDetailTab[] = [
  { id: "overview", label: "Overview", icon: <Building2 size={14} /> },
  { id: "contact", label: "Contact & address", icon: <MapPin size={14} /> },
  { id: "credit", label: "Credit & terms", icon: <CreditCard size={14} /> },
  { id: "activity", label: "Activity", icon: <Activity size={14} /> },
];

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return <div className="min-w-0"><dt className="text-[10px] text-[#7A8799]">{label}</dt><dd className="mt-1 break-words text-[12px] font-medium text-[#273142]">{children || "—"}</dd></div>;
}

function DetailSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return <Card className="p-4 sm:p-5"><div className="mb-4"><h2 className="text-[13px] font-semibold text-[#273142]">{title}</h2>{description && <p className="mt-1 text-[10px] leading-4 text-[#7A8799]">{description}</p>}</div>{children}</Card>;
}

function CustomerOverview({ customer }: { customer: CustomerRecord }) {
  const utilization = customer.creditLimit > 0 ? Math.min((customer.outstandingAmount / customer.creditLimit) * 100, 100) : 0;
  const availableCredit = Math.max(customer.creditLimit - customer.outstandingAmount, 0);

  return <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-3">
      <Card className="p-4"><p className="text-[10px] text-[#7A8799]">Credit limit</p><p className="mt-1.5 text-[17px] font-semibold tabular-nums text-[#273142]">{formatINR(customer.creditLimit)}</p></Card>
      <Card className="p-4"><p className="text-[10px] text-[#7A8799]">Outstanding balance</p><p className="mt-1.5 text-[17px] font-semibold tabular-nums text-[#273142]">{formatINR(customer.outstandingAmount)}</p></Card>
      <Card className="p-4"><p className="text-[10px] text-[#7A8799]">Available credit</p><p className="mt-1.5 text-[17px] font-semibold tabular-nums text-[#16834A]">{formatINR(availableCredit)}</p></Card>
    </div>
    <div className="grid gap-4 xl:grid-cols-2">
      <DetailSection title="Customer information" description="Master record identifiers and account classification.">
        <dl className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <DetailField label="Customer name">{customer.customerName}</DetailField>
          <DetailField label="Customer code"><span className="font-mono">{customer.customerCode}</span></DetailField>
          <DetailField label="Customer group">{customer.customerGroup}</DetailField>
          <DetailField label="Account status"><Badge variant={customer.status === "Active" ? "success" : "neutral"} size="xs" dot>{customer.status}</Badge></DetailField>
          <DetailField label="GSTIN"><span className="font-mono">{customer.gstin}</span></DetailField>
          <DetailField label="Payment terms">{customer.paymentTerms}</DetailField>
        </dl>
      </DetailSection>
      <DetailSection title="Credit utilization" description="Current receivable compared with the configured credit limit.">
        <div className="flex items-center justify-between gap-3 text-[11px]"><span className="text-[#64748B]">{customer.creditStatus}</span><strong className="tabular-nums text-[#273142]">{utilization.toFixed(0)}%</strong></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EEF1F5]"><div className={`h-full rounded-full ${customer.creditStatus === "Overdue" ? "bg-[#DC2626]" : customer.creditStatus === "Near Limit" ? "bg-[#D99416]" : "bg-[#16834A]"}`} style={{ width: `${utilization}%` }} /></div>
        <div className="mt-2 flex justify-between text-[10px] text-[#7A8799]"><span>{formatINR(customer.outstandingAmount)} used</span><span>{formatINR(customer.creditLimit)} limit</span></div>
      </DetailSection>
    </div>
  </div>;
}

function CustomerContact({ customer }: { customer: CustomerRecord }) {
  return <div className="grid gap-4 xl:grid-cols-2">
    <DetailSection title="Contact details" description="Primary contacts for orders and account communications.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <DetailField label="Contact person"><span className="inline-flex items-center gap-2"><UserRound size={13} className="text-[#7A8799]" />{customer.customerName}</span></DetailField>
        <DetailField label="Phone number"><a className="inline-flex items-center gap-2 text-[#0B57D0] hover:underline" href={`tel:${customer.phoneNumber}`}><Phone size={13} />{customer.phoneNumber}</a></DetailField>
        <DetailField label="Email"><a className="text-[#0B57D0] hover:underline" href={`mailto:${customer.email}`}>{customer.email}</a></DetailField>
      </dl>
    </DetailSection>
    <DetailSection title="Address" description="Registered billing and business address.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <DetailField label="Street address">{customer.address}</DetailField>
        <DetailField label="City">{customer.city}</DetailField>
        <DetailField label="State">{customer.state}</DetailField>
        <DetailField label="GSTIN"><span className="font-mono">{customer.gstin}</span></DetailField>
      </dl>
    </DetailSection>
  </div>;
}

function CustomerCredit({ customer }: { customer: CustomerRecord }) {
  const availableCredit = Math.max(customer.creditLimit - customer.outstandingAmount, 0);
  return <div className="grid gap-4 xl:grid-cols-2">
    <DetailSection title="Credit profile" description="Configured limit and current receivable position.">
      <dl className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <DetailField label="Credit limit">{formatINR(customer.creditLimit)}</DetailField>
        <DetailField label="Outstanding amount">{formatINR(customer.outstandingAmount)}</DetailField>
        <DetailField label="Available credit">{formatINR(availableCredit)}</DetailField>
        <DetailField label="Credit status"><Badge variant={customer.creditStatus === "Overdue" ? "danger" : customer.creditStatus === "Near Limit" ? "warning" : customer.creditStatus === "Within Limit" ? "success" : "neutral"} size="xs">{customer.creditStatus}</Badge></DetailField>
      </dl>
    </DetailSection>
    <DetailSection title="Payment terms" description="Default terms applied to this customer's invoices.">
      <dl className="grid gap-y-5 sm:grid-cols-2">
        <DetailField label="Terms">{customer.paymentTerms}</DetailField>
        <DetailField label="Account group">{customer.customerGroup}</DetailField>
      </dl>
    </DetailSection>
  </div>;
}

function CustomerActivity() {
  return <Card className="flex min-h-52 flex-col items-center justify-center p-8 text-center">
    <span className="grid size-10 place-items-center rounded-full bg-[#F1F5F9] text-[#64748B]"><Activity size={17} /></span>
    <h2 className="mt-3 text-[13px] font-semibold text-[#273142]">No activity to show</h2>
    <p className="mt-1 max-w-sm text-[11px] leading-5 text-[#7A8799]">Sales orders, invoices, and account updates associated with this customer will appear here.</p>
  </Card>;
}

export default function CustomerDetailPage() {
  const params = useParams<{ customerId: string }>();
  const [activeTab, setActiveTab] = useState<CustomerTab>("overview");
  const [storedCustomer, setStoredCustomer] = useState<CustomerRecord | null>(null);
  const [storageLoaded, setStorageLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(`erp-master-customer-${params.customerId}`);
      if (saved) {
        const parsed = JSON.parse(saved) as CustomerRecord;
        if (parsed.id === params.customerId) setStoredCustomer(parsed);
      }
    } catch {
      // Fall back to the bundled master records when storage is unavailable.
    } finally {
      setStorageLoaded(true);
    }
  }, [params.customerId]);

  const customer = storedCustomer?.id === params.customerId
    ? storedCustomer
    : initialCustomers.find((record) => record.id === params.customerId || record.customerCode === params.customerId);

  if (!customer) {
    if (!storageLoaded) return <div className="rounded-xl border border-[#E6EAF0] bg-white p-8 text-center text-[11px] text-[#64748B]">Loading customer…</div>;
    return <div className="mx-auto max-w-xl rounded-xl border border-[#E6EAF0] bg-white p-8 text-center"><h1 className="text-[16px] font-semibold text-[#273142]">Customer not found</h1><p className="mt-2 text-[11px] text-[#64748B]">This customer record is not available in the current master data.</p><Link href="/master/customers" className="mt-4 inline-flex text-[11px] font-medium text-[#0B57D0] hover:underline">Back to Customer Master</Link></div>;
  }

  const content = activeTab === "overview"
    ? <CustomerOverview customer={customer} />
    : activeTab === "contact"
      ? <CustomerContact customer={customer} />
      : activeTab === "credit"
        ? <CustomerCredit customer={customer} />
        : <CustomerActivity />;

  return <MasterDetailLayout
    title={customer.customerName}
    eyebrow={`${customer.customerGroup} customer`}
    subtitle={`${customer.customerCode} · ${customer.city}, ${customer.state}`}
    backHref="/master/customers"
    backLabel="Back to Customer Master"
    actions={<Badge variant={customer.status === "Active" ? "success" : "neutral"} size="sm" dot>{customer.status}</Badge>}
    tabs={tabs}
    activeTab={activeTab}
    onTabChange={(tabId) => setActiveTab(tabId as CustomerTab)}
  >{content}</MasterDetailLayout>;
}
