export type OrderStatus = "draft" | "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

export interface SalesOrder {
  id: string;
  orderNumber: string;
  orderDate: string;
  customer: string;
  warehouse: string;
  status: OrderStatus;
  expectedDate: string;
  itemCount: number;
  total: number;
  isBilled: boolean;
  paymentAmount: number;
  outstanding: number;
}

// Illustrative records for the Sales Order experiment only.
export const salesOrders: SalesOrder[] = [
  { id: "so-1048", orderNumber: "SO-2026-1048", orderDate: "2026-12-05", customer: "Sri Murugan Medicals", warehouse: "Central Warehouse", status: "confirmed", expectedDate: "2026-12-09", itemCount: 8, total: 42850, isBilled: true, paymentAmount: 20000, outstanding: 22850 },
  { id: "so-1047", orderNumber: "SO-2026-1047", orderDate: "2026-12-05", customer: "Kongu Care Pharmacy", warehouse: "Tiruppur DC", status: "pending", expectedDate: "2026-12-10", itemCount: 12, total: 76320, isBilled: false, paymentAmount: 0, outstanding: 76320 },
  { id: "so-1046", orderNumber: "SO-2026-1046", orderDate: "2026-12-04", customer: "Meenakshi Health Agency", warehouse: "Madurai DC", status: "processing", expectedDate: "2026-12-08", itemCount: 6, total: 31560, isBilled: true, paymentAmount: 31560, outstanding: 0 },
  { id: "so-1045", orderNumber: "SO-2026-1045", orderDate: "2026-12-04", customer: "Annur Wellness Store", warehouse: "Tiruppur DC", status: "shipped", expectedDate: "2026-12-06", itemCount: 5, total: 18400, isBilled: true, paymentAmount: 0, outstanding: 18400 },
  { id: "so-1044", orderNumber: "SO-2026-1044", orderDate: "2026-12-03", customer: "Lakshmi Pharma", warehouse: "Central Warehouse", status: "delivered", expectedDate: "2026-12-05", itemCount: 9, total: 52990, isBilled: true, paymentAmount: 52990, outstanding: 0 },
  { id: "so-1043", orderNumber: "SO-2026-1043", orderDate: "2026-12-03", customer: "CityCare Medicals", warehouse: "Salem DC", status: "draft", expectedDate: "2026-12-11", itemCount: 3, total: 12750, isBilled: false, paymentAmount: 0, outstanding: 12750 },
  { id: "so-1042", orderNumber: "SO-2026-1042", orderDate: "2026-12-02", customer: "Green Cross Pharmacy", warehouse: "Central Warehouse", status: "cancelled", expectedDate: "2026-12-07", itemCount: 4, total: 22100, isBilled: false, paymentAmount: 0, outstanding: 0 },
  { id: "so-1041", orderNumber: "SO-2026-1041", orderDate: "2026-12-01", customer: "New Life Medicals", warehouse: "Madurai DC", status: "pending", expectedDate: "2026-12-08", itemCount: 7, total: 39800, isBilled: true, paymentAmount: 10000, outstanding: 29800 },
];
