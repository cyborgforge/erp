export type PurchaseInvoiceStatus = "draft" | "received" | "unpaid" | "partially-paid" | "paid" | "overdue" | "cancelled";

export interface PurchaseInvoiceLineItem {
  id: string;
  itemCode: string;
  description: string;
  secondary: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
}

export interface PurchaseInvoice {
  id: string;
  invoiceNumber: string;
  vendorInvoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  vendor: string;
  warehouse: string;
  itemCount: number;
  total: number;
  paidAmount: number;
  outstanding: number;
  status: PurchaseInvoiceStatus;
  lineItems: PurchaseInvoiceLineItem[];
}

const lineTemplates = [
  { itemCode: "DL-650", description: "Dolo 650 mg tablets", unit: "Strip", secondary: "Paracetamol · 15 tablets / strip" },
  { itemCode: "AG-625", description: "Augmentin 625 Duo tablets", unit: "Strip", secondary: "Amoxicillin + clavulanate · 10 tablets / strip" },
  { itemCode: "PN-40", description: "Pan 40 tablets", unit: "Strip", secondary: "Pantoprazole 40 mg · 15 tablets / strip" },
];

function createLineItems(invoiceId: string, itemCount: number, total: number): PurchaseInvoiceLineItem[] {
  const quantities = [Math.round(itemCount * 0.5), Math.round(itemCount * 0.3), 0];
  quantities[2] = itemCount - quantities[0] - quantities[1];
  const amounts = [Math.round(total * 0.5 * 100) / 100, Math.round(total * 0.3 * 100) / 100, 0];
  amounts[2] = Math.round((total - amounts[0] - amounts[1]) * 100) / 100;

  return lineTemplates.map((template, index) => ({
    id: `${invoiceId}-line-${index + 1}`,
    ...template,
    quantity: quantities[index],
    rate: amounts[index] / quantities[index],
    amount: amounts[index],
  }));
}

// Sample purchase invoices for the Purchase Invoices register.
export const purchaseInvoices: PurchaseInvoice[] = [
  { id: "pi-1294", invoiceNumber: "PI-2026-1294", vendorInvoiceNumber: "MED/26-27/8841", invoiceDate: "2026-12-12", dueDate: "2027-01-11", vendor: "Apollo Distributors", warehouse: "Central Warehouse", itemCount: 18, total: 186450, paidAmount: 0, outstanding: 186450, status: "received", lineItems: createLineItems("pi-1294", 18, 186450) },
  { id: "pi-1293", invoiceNumber: "PI-2026-1293", vendorInvoiceNumber: "CIP/INV/61208", invoiceDate: "2026-12-11", dueDate: "2027-01-10", vendor: "Cipla Limited", warehouse: "Coimbatore Hub", itemCount: 12, total: 94280, paidAmount: 40000, outstanding: 54280, status: "partially-paid", lineItems: createLineItems("pi-1293", 12, 94280) },
  { id: "pi-1292", invoiceNumber: "PI-2026-1292", vendorInvoiceNumber: "SUN-26-77193", invoiceDate: "2026-12-10", dueDate: "2027-01-09", vendor: "Sun Pharma Wholesale", warehouse: "Central Warehouse", itemCount: 24, total: 248900, paidAmount: 248900, outstanding: 0, status: "paid", lineItems: createLineItems("pi-1292", 24, 248900) },
  { id: "pi-1291", invoiceNumber: "PI-2026-1291", vendorInvoiceNumber: "MANK/45172", invoiceDate: "2026-12-09", dueDate: "2027-01-08", vendor: "Mankind Pharma Depot", warehouse: "Madurai DC", itemCount: 9, total: 67320, paidAmount: 0, outstanding: 67320, status: "unpaid", lineItems: createLineItems("pi-1291", 9, 67320) },
  { id: "pi-1290", invoiceNumber: "PI-2026-1290", vendorInvoiceNumber: "ABT/26/90317", invoiceDate: "2026-12-08", dueDate: "2026-12-13", vendor: "Abbott Healthcare", warehouse: "Coimbatore Hub", itemCount: 15, total: 128600, paidAmount: 25000, outstanding: 103600, status: "overdue", lineItems: createLineItems("pi-1290", 15, 128600) },
  { id: "pi-1289", invoiceNumber: "PI-2026-1289", vendorInvoiceNumber: "ZYD/INV/32590", invoiceDate: "2026-12-07", dueDate: "2027-01-06", vendor: "Zydus Healthcare", warehouse: "Salem DC", itemCount: 11, total: 81540, paidAmount: 81540, outstanding: 0, status: "paid", lineItems: createLineItems("pi-1289", 11, 81540) },
  { id: "pi-1288", invoiceNumber: "PI-2026-1288", vendorInvoiceNumber: "TOR/26-27/1184", invoiceDate: "2026-12-06", dueDate: "2027-01-05", vendor: "Torrent Pharmaceuticals", warehouse: "Central Warehouse", itemCount: 7, total: 53900, paidAmount: 0, outstanding: 53900, status: "draft", lineItems: createLineItems("pi-1288", 7, 53900) },
  { id: "pi-1287", invoiceNumber: "PI-2026-1287", vendorInvoiceNumber: "ALK/IND/74821", invoiceDate: "2026-12-05", dueDate: "2027-01-04", vendor: "Alkem Laboratories", warehouse: "Madurai DC", itemCount: 13, total: 107250, paidAmount: 107250, outstanding: 0, status: "paid", lineItems: createLineItems("pi-1287", 13, 107250) },
  { id: "pi-1286", invoiceNumber: "PI-2026-1286", vendorInvoiceNumber: "INT/26/5521", invoiceDate: "2026-12-03", dueDate: "2027-01-02", vendor: "Intas Pharmaceuticals", warehouse: "Salem DC", itemCount: 8, total: 62400, paidAmount: 0, outstanding: 62400, status: "cancelled", lineItems: createLineItems("pi-1286", 8, 62400) },
];
