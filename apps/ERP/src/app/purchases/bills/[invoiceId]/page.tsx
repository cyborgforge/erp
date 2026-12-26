"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Printer } from "lucide-react";
import { Button } from "@erp/ui/components/Button";
import { formatINR } from "@erp/ui/lib/format-currency";
import { TransactionDetailLayout } from "@/components/transactions/TransactionDetailLayout";
import { purchaseInvoices } from "@/data/purchase-invoices-mock";
import type { PurchaseInvoiceStatus } from "@/data/purchase-invoices-mock";

const statusLabels: Record<PurchaseInvoiceStatus, string> = {
  draft: "Draft",
  received: "Received",
  unpaid: "Unpaid",
  "partially-paid": "Partially paid",
  paid: "Paid",
  overdue: "Overdue",
  cancelled: "Cancelled",
};

const statusVariants = {
  draft: "neutral",
  received: "info",
  unpaid: "warning",
  "partially-paid": "warning",
  paid: "success",
  overdue: "danger",
  cancelled: "neutral",
} as const;

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function PurchaseInvoiceDetailPage() {
  const params = useParams<{ invoiceId: string }>();
  const invoice = purchaseInvoices.find((record) => record.id === params.invoiceId || record.invoiceNumber === params.invoiceId);

  if (!invoice) {
    return <div className="mx-auto max-w-xl rounded-xl border border-[#E6EAF0] bg-white p-8 text-center"><h1 className="text-[16px] font-semibold text-[#273142]">Purchase invoice not found</h1><p className="mt-2 text-[11px] text-[#64748B]">The requested invoice is not available in the current register.</p><Link href="/purchases/bills" className="mt-4 inline-flex text-[11px] font-medium text-[#0B57D0] hover:underline">Back to Purchase Invoices</Link></div>;
  }

  return <TransactionDetailLayout
    title="Purchase Invoice"
    documentNumber={invoice.invoiceNumber}
    subtitle={`Vendor invoice ${invoice.vendorInvoiceNumber}`}
    status={statusLabels[invoice.status]}
    statusVariant={statusVariants[invoice.status]}
    backHref="/purchases/bills"
    backLabel="Back to Purchase Invoices"
    actions={<Button type="button" variant="outline" size="xs" height={30} paddingX={10} leftIcon={<Printer size={13} />} label="Print invoice" onClick={() => window.print()} />}
    counterpartyLabel="Vendor"
    counterpartyName={invoice.vendor}
    counterpartyDetails={[`Vendor invoice number: ${invoice.vendorInvoiceNumber}`, `Receiving warehouse: ${invoice.warehouse}`]}
    documentFields={[
      { label: "Invoice date", value: formatDate(invoice.invoiceDate) },
      { label: "Due date", value: formatDate(invoice.dueDate) },
      { label: "Warehouse", value: invoice.warehouse },
      { label: "Line items", value: String(invoice.lineItems.length) },
    ]}
    lineItems={invoice.lineItems}
    totals={[
      { label: "Invoice total", value: formatINR(invoice.total) },
      { label: "Amount paid", value: formatINR(invoice.paidAmount) },
      { label: "Outstanding", value: formatINR(invoice.outstanding), emphasis: true },
    ]}
  />;
}
