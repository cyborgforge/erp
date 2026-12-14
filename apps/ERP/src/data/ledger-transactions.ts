import { roundCurrency } from "@/lib/formatters";
import type {
  LedgerTransactionRecord,
  LedgerTransactionType,
} from "@/types/master";

type RawLedgerEntry = Omit<LedgerTransactionRecord, "balance">;

const CREDIT_NORMAL_TYPES = new Set<LedgerTransactionType>([
  "Payables",
  "Income",
]);

/**
 * Computes running per-account balances in chronological order.
 * - Asset/Expense accounts (Receivables, Expenses) use normal debit balance (Dr - Cr).
 * - Liability/Revenue accounts (Payables, Income) use normal credit balance (Cr - Dr).
 * Returns records ordered newest-first for register display.
 */
function buildLedgerTransactions(
  entries: RawLedgerEntry[],
): LedgerTransactionRecord[] {
  const chronological = [...entries].sort((a, b) =>
    a.transactionDate.localeCompare(b.transactionDate) ||
    a.transactionId.localeCompare(b.transactionId),
  );

  const runningByAccount = new Map<string, number>();

  const withBalances = chronological.map((entry) => {
    const previous = runningByAccount.get(entry.accountName) ?? 0;
    const delta = CREDIT_NORMAL_TYPES.has(entry.transactionType)
      ? entry.creditAmount - entry.debitAmount
      : entry.debitAmount - entry.creditAmount;
    const balance = roundCurrency(previous + delta);
    runningByAccount.set(entry.accountName, balance);
    return { ...entry, balance };
  });

  return withBalances.reverse();
}

const rawEntries: RawLedgerEntry[] = [
  // FY 2025-26 entries
  {
    id: "txn-001",
    transactionId: "TXN-2601",
    transactionDate: "2026-02-14",
    voucherNumber: "JV-2526-0118",
    referenceNumber: "INV-2026-0412",
    accountName: "Accounts Receivable",
    partyName: "Sri Murugan Medicals",
    transactionType: "Receivables",
    description: "Credit sales invoice raised for monthly pharmacy replenishment",
    debitAmount: 145000,
    creditAmount: 0,
    financialYear: "FY 2025-26",
  },
  {
    id: "txn-002",
    transactionId: "TXN-2602",
    transactionDate: "2026-02-20",
    voucherNumber: "RV-2526-0094",
    referenceNumber: "NEFT-8841209",
    accountName: "Accounts Receivable",
    partyName: "Sri Murugan Medicals",
    transactionType: "Receivables",
    description: "NEFT part-payment received against INV-2026-0412",
    debitAmount: 0,
    creditAmount: 95000,
    financialYear: "FY 2025-26",
  },
  {
    id: "txn-003",
    transactionId: "TXN-2603",
    transactionDate: "2026-03-04",
    voucherNumber: "PV-2526-0205",
    referenceNumber: "BILL-SUN-189",
    accountName: "Accounts Payable",
    partyName: "Sun Pharma Lifesciences Ltd",
    transactionType: "Payables",
    description: "Vendor purchase bill booked for analgesics and antibiotics",
    debitAmount: 0,
    creditAmount: 215000,
    financialYear: "FY 2025-26",
  },
  {
    id: "txn-004",
    transactionId: "TXN-2604",
    transactionDate: "2026-03-18",
    voucherNumber: "PM-2526-0177",
    referenceNumber: "RTGS-4490123",
    accountName: "Accounts Payable",
    partyName: "Sun Pharma Lifesciences Ltd",
    transactionType: "Payables",
    description: "RTGS settlement against BILL-SUN-189",
    debitAmount: 150000,
    creditAmount: 0,
    financialYear: "FY 2025-26",
  },
  {
    id: "txn-005",
    transactionId: "TXN-2605",
    transactionDate: "2026-03-22",
    voucherNumber: "SV-2526-0341",
    referenceNumber: "POS-2026-4410",
    accountName: "Sales Revenue",
    partyName: "Counter Retail Sales",
    transactionType: "Income",
    description: "Daily retail counter pharmacy sales summary",
    debitAmount: 0,
    creditAmount: 186400,
    financialYear: "FY 2025-26",
  },
  {
    id: "txn-006",
    transactionId: "TXN-2606",
    transactionDate: "2026-03-28",
    voucherNumber: "EV-2526-0142",
    referenceNumber: "EXP-2026-089",
    accountName: "Operating Expenses",
    partyName: "TANGEDCO & Facility Rentals",
    transactionType: "Expenses",
    description: "Warehouse cold-storage electricity and monthly lease charges",
    debitAmount: 48500,
    creditAmount: 0,
    financialYear: "FY 2025-26",
  },

  // FY 2026-27 entries
  {
    id: "txn-007",
    transactionId: "TXN-2701",
    transactionDate: "2026-05-12",
    voucherNumber: "SV-2627-0048",
    referenceNumber: "INV-2026-0611",
    accountName: "Sales Revenue",
    partyName: "Cauvery Multispeciality Hospital",
    transactionType: "Income",
    description: "Hospital bulk supply revenue recognized on delivery",
    debitAmount: 0,
    creditAmount: 325000,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-008",
    transactionId: "TXN-2702",
    transactionDate: "2026-06-08",
    voucherNumber: "EV-2627-0071",
    referenceNumber: "GRN-2026-214",
    accountName: "Cost of Goods Sold",
    partyName: "Kaveri Medical Distributors",
    transactionType: "Expenses",
    description: "Inventory purchase cost booked for Q1 pharmacy stock",
    debitAmount: 194000,
    creditAmount: 0,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-009",
    transactionId: "TXN-2703",
    transactionDate: "2026-07-19",
    voucherNumber: "JV-2627-0102",
    referenceNumber: "INV-2026-0745",
    accountName: "Accounts Receivable",
    partyName: "Meenakshi Pharma Distributors",
    transactionType: "Receivables",
    description: "B2B wholesale dispatch invoice with 45-day credit terms",
    debitAmount: 268000,
    creditAmount: 0,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-010",
    transactionId: "TXN-2704",
    transactionDate: "2026-08-24",
    voucherNumber: "PV-2627-0129",
    referenceNumber: "BILL-APX-310",
    accountName: "Accounts Payable",
    partyName: "Apex Formulations Pvt Ltd",
    transactionType: "Payables",
    description: "Credit purchase bill for digestive and cardiac formulations",
    debitAmount: 0,
    creditAmount: 178500,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-011",
    transactionId: "TXN-2705",
    transactionDate: "2026-09-14",
    voucherNumber: "RV-2627-0148",
    referenceNumber: "UPI-7712045",
    accountName: "Accounts Receivable",
    partyName: "Meenakshi Pharma Distributors",
    transactionType: "Receivables",
    description: "Collection received against INV-2026-0745",
    debitAmount: 0,
    creditAmount: 120000,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-012",
    transactionId: "TXN-2706",
    transactionDate: "2026-10-05",
    voucherNumber: "EV-2627-0183",
    referenceNumber: "LOG-2026-052",
    accountName: "Operating Expenses",
    partyName: "Bharath Cold-Chain Logistics",
    transactionType: "Expenses",
    description: "Refrigerated insulin and vaccine inter-hub freight charges",
    debitAmount: 36800,
    creditAmount: 0,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-013",
    transactionId: "TXN-2707",
    transactionDate: "2026-10-22",
    voucherNumber: "SV-2627-0211",
    referenceNumber: "INV-2026-0891",
    accountName: "Sales Revenue",
    partyName: "Kongu Care Pharmacy",
    transactionType: "Income",
    description: "GST sales invoice revenue for Tiruppur DC dispatch",
    debitAmount: 0,
    creditAmount: 242000,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-014",
    transactionId: "TXN-2708",
    transactionDate: "2026-11-09",
    voucherNumber: "PM-2627-0230",
    referenceNumber: "NEFT-6620194",
    accountName: "Accounts Payable",
    partyName: "Apex Formulations Pvt Ltd",
    transactionType: "Payables",
    description: "Partial vendor payout against BILL-APX-310",
    debitAmount: 85000,
    creditAmount: 0,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-015",
    transactionId: "TXN-2709",
    transactionDate: "2026-11-26",
    voucherNumber: "JV-2627-0254",
    referenceNumber: "SO-2026-1047",
    accountName: "Accounts Receivable",
    partyName: "Kongu Care Pharmacy",
    transactionType: "Receivables",
    description: "Receivable booked on credit order fulfillment",
    debitAmount: 158200,
    creditAmount: 0,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-016",
    transactionId: "TXN-2710",
    transactionDate: "2026-12-03",
    voucherNumber: "EV-2627-0278",
    referenceNumber: "GRN-2026-408",
    accountName: "Cost of Goods Sold",
    partyName: "Gujarat Healthcare Labs",
    transactionType: "Expenses",
    description: "Direct procurement cost for medical devices and strips",
    debitAmount: 118500,
    creditAmount: 0,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-017",
    transactionId: "TXN-2711",
    transactionDate: "2026-12-08",
    voucherNumber: "PV-2627-0291",
    referenceNumber: "BILL-KMD-409",
    accountName: "Accounts Payable",
    partyName: "Kaveri Medical Distributors",
    transactionType: "Payables",
    description: "Vendor bill for Coimbatore DC seasonal inventory restock",
    debitAmount: 0,
    creditAmount: 146200,
    financialYear: "FY 2026-27",
  },
  {
    id: "txn-018",
    transactionId: "TXN-2712",
    transactionDate: "2026-12-12",
    voucherNumber: "SV-2627-0314",
    referenceNumber: "POS-2026-8421",
    accountName: "Sales Revenue",
    partyName: "Walk-in Retail Customers",
    transactionType: "Income",
    description: "Consolidated POS pharmacy & OTC counter receipts",
    debitAmount: 0,
    creditAmount: 164800,
    financialYear: "FY 2026-27",
  },
];

export const initialLedgerTransactions: LedgerTransactionRecord[] =
  buildLedgerTransactions(rawEntries);
