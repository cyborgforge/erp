import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, FileText } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Card } from "@erp/ui/components/Card";

export interface TransactionLineItem {
  id: string;
  itemCode: string;
  description: string;
  secondary?: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
}

export interface TransactionDetailField {
  label: string;
  value: ReactNode;
}

export interface TransactionTotal {
  label: string;
  value: string;
  emphasis?: boolean;
}

interface TransactionDetailLayoutProps {
  title: string;
  documentNumber: string;
  subtitle?: string;
  status: string;
  statusVariant?: BadgeVariant;
  backHref: string;
  backLabel: string;
  actions?: ReactNode;
  counterpartyLabel: string;
  counterpartyName: string;
  counterpartyDetails?: string[];
  documentFields: TransactionDetailField[];
  lineItems: TransactionLineItem[];
  totals: TransactionTotal[];
  note?: string;
}

export function TransactionDetailLayout({
  title,
  documentNumber,
  subtitle,
  status,
  statusVariant = "neutral",
  backHref,
  backLabel,
  actions,
  counterpartyLabel,
  counterpartyName,
  counterpartyDetails = [],
  documentFields,
  lineItems,
  totals,
  note,
}: TransactionDetailLayoutProps) {
  return (
    <section className="mx-auto min-w-0 max-w-[1440px] space-y-4 pb-8">
      <Link href={backHref} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] transition-colors hover:text-[#0B57D0]">
        <ArrowLeft size={13} />{backLabel}
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#E6EAF0] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#EEF4FF] text-[#0B57D0]"><FileText size={18} /></span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2"><h1 className="text-[18px] font-semibold text-[#273142]">{title}</h1><Badge variant={statusVariant} size="xs" dot>{status}</Badge></div>
            <p className="mt-1 font-mono text-[11px] font-medium text-[#475569]">{documentNumber}</p>
            {subtitle && <p className="mt-1 text-[10px] text-[#7A8799]">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </header>

      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-4">
          <Card className="p-4 sm:p-5">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#7A8799]">{counterpartyLabel}</p>
            <h2 className="text-[14px] font-semibold text-[#273142]">{counterpartyName}</h2>
            {counterpartyDetails.length > 0 && <div className="mt-2 space-y-1">{counterpartyDetails.map((detail, index) => <p key={`${detail}-${index}`} className="break-words text-[11px] leading-4 text-[#64748B]">{detail}</p>)}</div>}
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8EDF3] px-4 py-3 sm:px-5">
              <div><h2 className="text-[13px] font-semibold text-[#273142]">Line items</h2><p className="mt-0.5 text-[10px] text-[#7A8799]">{lineItems.length} lines · {lineItems.reduce((sum, item) => sum + item.quantity, 0)} units</p></div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left">
                <thead><tr className="bg-[#F8FAFC] text-[9px] font-semibold uppercase tracking-[0.04em] text-[#7A8799]">
                  <th className="px-4 py-2.5 sm:px-5">Item</th><th className="px-3 py-2.5">Code</th><th className="px-3 py-2.5 text-right">Qty</th><th className="px-3 py-2.5">Unit</th><th className="px-3 py-2.5 text-right">Rate</th><th className="px-4 py-2.5 text-right sm:px-5">Amount</th>
                </tr></thead>
                <tbody>{lineItems.map((item) => <tr key={item.id} className="border-t border-[#EEF1F5] text-[11px] text-[#475569]">
                  <td className="max-w-[260px] px-4 py-3 sm:px-5"><p className="font-medium text-[#273142]">{item.description}</p>{item.secondary && <p className="mt-1 text-[9px] text-[#8993A4]">{item.secondary}</p>}</td>
                  <td className="whitespace-nowrap px-3 py-3 font-mono text-[10px]">{item.itemCode}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{item.quantity}</td>
                  <td className="whitespace-nowrap px-3 py-3">{item.unit}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">₹{item.rate.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-[#273142] sm:px-5">₹{item.amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>)}</tbody>
              </table>
            </div>
            {note && <div className="border-t border-[#EEF1F5] bg-[#FBFCFE] px-4 py-3 text-[10px] leading-4 text-[#64748B] sm:px-5"><span className="font-semibold text-[#475569]">Note: </span>{note}</div>}
          </Card>
        </div>

        <aside className="min-w-0 space-y-4">
          <Card className="p-4 sm:p-5">
            <h2 className="mb-3 text-[12px] font-semibold text-[#273142]">Document details</h2>
            <dl className="grid gap-y-3">{documentFields.map((field) => <div key={field.label} className="flex items-start justify-between gap-3"><dt className="text-[10px] text-[#7A8799]">{field.label}</dt><dd className="text-right text-[10px] font-medium text-[#273142]">{field.value}</dd></div>)}</dl>
          </Card>
          <Card className="p-4 sm:p-5">
            <h2 className="mb-3 text-[12px] font-semibold text-[#273142]">Amount summary</h2>
            <div className="space-y-3">{totals.map((total) => <div key={total.label} className={`flex items-start justify-between gap-3 ${total.emphasis ? "border-t border-[#E8EDF3] pt-3" : ""}`}><span className={`text-[10px] ${total.emphasis ? "font-semibold text-[#273142]" : "text-[#7A8799]"}`}>{total.label}</span><strong className={`text-right tabular-nums ${total.emphasis ? "text-[15px] text-[#273142]" : "text-[11px] font-medium text-[#475569]"}`}>{total.value}</strong></div>)}</div>
          </Card>
        </aside>
      </div>
    </section>
  );
}
