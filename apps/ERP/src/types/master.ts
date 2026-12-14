import type { ReactNode } from "react";

export type RecordStatus = "Active" | "Inactive";

export type MasterTabId = "all" | "active" | "inactive";

export interface MasterTabOption<TabId extends string = MasterTabId> {
  id: TabId;
  label: string;
  count?: number;
}

export interface MasterFilterOption {
  value: string;
  label: string;
}

export interface MasterFilterConfig<T, K extends string = string> {
  id: K;
  label: string;
  allLabel: string;
  options: MasterFilterOption[];
  getValue: (row: T) => string;
}

export interface MasterSummaryCardItem {
  id: string;
  label: string;
  value: string | number;
  description?: string;
  icon: ReactNode;
  iconClassName?: string;
}

export type ItemType =
  | "Medicine"
  | "Supplement"
  | "Consumable"
  | "Medical Device"
  | "Personal Care";

export interface ItemRecord {
  id: string;
  itemCode: string;
  itemName: string;
  category: string;
  brand: string;
  itemType: ItemType;
  unit: string;
  barcode: string;
  hsnCode: string;
  sellingPrice: number;
  costPrice: number;
  taxRate: number;
  reorderLevel: number;
  status: RecordStatus;
  description: string;
}

export type CustomerGroup =
  | "Retail"
  | "Wholesale"
  | "Distributor"
  | "Hospital"
  | "Pharmacy";

export type CreditStatus =
  | "Within Limit"
  | "Near Limit"
  | "Overdue"
  | "No Credit";

export interface CustomerRecord {
  id: string;
  customerCode: string;
  customerName: string;
  customerGroup: CustomerGroup;
  phoneNumber: string;
  email: string;
  city: string;
  state: string;
  gstin: string;
  creditLimit: number;
  outstandingAmount: number;
  creditStatus: CreditStatus;
  status: RecordStatus;
  address: string;
  paymentTerms: string;
}

export type RetailCustomerType = "Individual" | "Retail";

export type RegistrationStatus = "Registered" | "Unregistered" | "Composition";

export interface RetailCustomerRecord {
  id: string;
  customerCode: string;
  customerName: string;
  customerType: RetailCustomerType;
  mobileNumber: string;
  email: string;
  city: string;
  state: string;
  gstin: string;
  registrationStatus: RegistrationStatus;
  creditLimit: number;
  status: RecordStatus;
  address: string;
  loyaltyPoints: number;
}

export type VendorGroup =
  | "Manufacturer"
  | "Distributor"
  | "Wholesaler"
  | "Supplier"
  | "Service Provider";

export type VendorPaymentTerms =
  | "Immediate"
  | "Net 7 Days"
  | "Net 15 Days"
  | "Net 30 Days"
  | "Net 45 Days";

export interface VendorRecord {
  id: string;
  vendorCode: string;
  vendorName: string;
  vendorGroup: VendorGroup;
  contactPerson: string;
  mobileNumber: string;
  email: string;
  city: string;
  state: string;
  gstin: string;
  paymentTerms: VendorPaymentTerms;
  outstandingAmount: number;
  status: RecordStatus;
  address: string;
}

export type StockStatus = "In Stock" | "Out of Stock" | "Negative Stock";

export type InventoryTabId =
  | "all"
  | "in-stock"
  | "out-of-stock"
  | "negative-stock";

export interface InventoryStatusRecord {
  id: string;
  itemCode: string;
  itemName: string;
  category: string;
  brand: string;
  facility: string;
  totalQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  stockUnit: string;
  unitCost: number;
  stockValue: number;
  reorderLevel: number;
  lastUpdated: string;
  recentMovements: {
    id: string;
    date: string;
    type: "Receipt" | "Issue" | "Reservation" | "Adjustment";
    reference: string;
    quantityChange: number;
  }[];
}

export type ValuationMethod = "FIFO" | "Weighted Average";

export type ValuationTabId = "all" | "positive" | "zero";

export interface InventoryValuationRecord {
  id: string;
  itemCode: string;
  itemName: string;
  category: string;
  facility: string;
  stockQuantity: number;
  stockUnit: string;
  averageCost: number;
  valuationRate: number;
  stockValue: number;
  valuationMethod: ValuationMethod;
  lastMovementDate: string;
  recentMovements: {
    id: string;
    date: string;
    type: "Receipt" | "Issue" | "Revaluation";
    reference: string;
    quantity: number;
    unitRate: number;
  }[];
}

export type LedgerTransactionType =
  | "Receivables"
  | "Payables"
  | "Income"
  | "Expenses";

export type LedgerTabId =
  | "all"
  | "receivables"
  | "payables"
  | "income"
  | "expenses";

export type FinancialYear = "FY 2025-26" | "FY 2026-27";

export interface LedgerTransactionRecord {
  id: string;
  transactionId: string;
  transactionDate: string;
  voucherNumber: string;
  referenceNumber: string;
  accountName: string;
  partyName: string;
  transactionType: LedgerTransactionType;
  description: string;
  debitAmount: number;
  creditAmount: number;
  balance: number;
  financialYear: FinancialYear;
}

export type InventoryAlertType =
  | "Low Stock"
  | "Near Expiry"
  | "Expired"
  | "Out of Stock";

export type InventoryAlertStatus = "Active" | "Resolved";

export type InventoryAlertTabId =
  | "all"
  | "low-stock"
  | "near-expiry"
  | "expired"
  | "out-of-stock";

export interface InventoryAlertRecord {
  id: string;
  itemCode: string;
  itemName: string;
  category: string;
  brand: string;
  facility: string;
  batchNumber: string;
  expiryDate: string;
  availableQuantity: number;
  minimumStock: number;
  stockUnit: string;
  alertStatus: InventoryAlertStatus;
}
