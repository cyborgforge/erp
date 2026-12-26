"use client";

import Link from "next/link";
import { Printer } from "lucide-react";
import { Button } from "@erp/ui/components/Button";
import { formatINR } from "@erp/ui/lib/format-currency";
import { TransactionDetailLayout, type TransactionLineItem } from "@/components/transactions/TransactionDetailLayout";
import { salesOrders, type OrderStatus } from "@/data/sales-orders-mock";

const statusDisplay: Record<OrderStatus, { label: string; variant: "neutral" | "warning" | "success" | "info" | "danger" }> = {
  draft: { label: "Draft", variant: "neutral" },
  pending: { label: "Pending confirmation", variant: "warning" },
  confirmed: { label: "Confirmed", variant: "success" },
  processing: { label: "Processing", variant: "info" },
  shipped: { label: "Shipped", variant: "info" },
  delivered: { label: "Delivered", variant: "success" },
  cancelled: { label: "Cancelled", variant: "danger" },
};

const productTemplates = [
  { itemCode: "PH-PCM-500", description: "Paracetamol 500 mg tablets", secondary: "Pain relief · 15 tablets / strip", unit: "Strip" },
  { itemCode: "PH-VTC-500", description: "Vitamin C 500 mg tablets", secondary: "Supplement · 10 tablets / strip", unit: "Strip" },
  { itemCode: "PH-ORS-001", description: "ORS powder sachet", secondary: "Oral rehydration salts · single sachet", unit: "Sachet" },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

function getOrderLineItems(orderId: string, itemCount: number, total: number): TransactionLineItem[] {
  const quantities = [Math.max(1, Math.floor(itemCount / 4)), Math.max(1, Math.floor(itemCount / 3)), 0];
  quantities[2] = itemCount - quantities[0] - quantities[1];
  const amounts = [Math.round(total * 0.36 * 100) / 100, Math.round(total * 0.29 * 100) / 100, 0];
  amounts[2] = Math.round((total - amounts[0] - amounts[1]) * 100) / 100;

  return productTemplates.map((product, index) => ({
    id: `${orderId}-line-${index + 1}`,
    ...product,
    quantity: quantities[index],
    rate: amounts[index] / quantities[index],
    amount: amounts[index],
  }));
}

export function SalesOrderDetails({ orderNumber }: { orderNumber: string }) {
  const order = salesOrders.find((item) => item.orderNumber === orderNumber);

  if (!order) {
    return <div className="mx-auto max-w-3xl rounded-xl border border-[#E6EAF0] bg-white p-8 text-center"><h1 className="text-[18px] font-semibold text-[#273142]">Sales order not found</h1><p className="mt-2 text-[12px] text-[#64748B]">The requested order could not be found in the experiment data.</p><Link href="/experiment/sales-order" className="mt-4 inline-flex text-[12px] font-medium text-[#0B57D0] hover:underline">Back to Sales Orders</Link></div>;
  }

  const status = statusDisplay[order.status];
  const paymentStatus = order.status === "cancelled" ? "Not applicable" : order.outstanding === 0 ? "Paid in full" : order.paymentAmount > 0 ? "Partially paid" : "Awaiting payment";

  return <TransactionDetailLayout
    title="Sales Order"
    documentNumber={order.orderNumber}
    subtitle={`${status.label} · Created ${formatDate(order.orderDate)}`}
    status={status.label}
    statusVariant={status.variant}
    backHref="/experiment/sales-order"
    backLabel="Back to Sales Orders"
    actions={<Button type="button" variant="outline" size="xs" height={30} paddingX={10} leftIcon={<Printer size={13} />} label="Print order" onClick={() => window.print()} />}
    counterpartyLabel="Customer"
    counterpartyName={order.customer}
    counterpartyDetails={[`Fulfillment warehouse: ${order.warehouse}`, `Expected delivery: ${formatDate(order.expectedDate)}`]}
    documentFields={[
      { label: "Order date", value: formatDate(order.orderDate) },
      { label: "Expected delivery", value: formatDate(order.expectedDate) },
      { label: "Warehouse", value: order.warehouse },
      { label: "Billing", value: order.isBilled ? "Billed" : "Not billed" },
      { label: "Payment status", value: paymentStatus },
    ]}
    lineItems={getOrderLineItems(order.id, order.itemCount, order.total)}
    totals={[
      { label: "Order total", value: formatINR(order.total) },
      { label: "Payments received", value: formatINR(order.paymentAmount) },
      { label: "Outstanding balance", value: formatINR(order.outstanding), emphasis: true },
    ]}
  />;
}
