import { INVENTORY_ALERT_CONFIG } from "@/config/inventory-alerts";
import { calculateDaysBetween } from "@/lib/formatters";
import type {
  InventoryAlertRecord,
  InventoryAlertType,
} from "@/types/master";

export interface EvaluatedBatchAlerts {
  daysToExpiry: number;
  isExpired: boolean;
  isNearExpiry: boolean;
  isOutOfStock: boolean;
  isLowStock: boolean;
  matchingTypes: InventoryAlertType[];
  primaryAlertType: InventoryAlertType | null;
}

/**
 * Evaluates all alert conditions for a batch using the centralized warning window.
 * Priority order for single primary badge display:
 * Expired -> Out of Stock -> Near Expiry -> Low Stock.
 */
export function evaluateBatchAlerts(
  record: InventoryAlertRecord,
  warningDays: number = INVENTORY_ALERT_CONFIG.nearExpiryWarningDays,
  referenceIsoDate?: string,
): EvaluatedBatchAlerts {
  const daysToExpiry = calculateDaysBetween(record.expiryDate, referenceIsoDate);
  const isExpired = daysToExpiry < 0;
  const isNearExpiry = daysToExpiry >= 0 && daysToExpiry <= warningDays;
  const isOutOfStock = record.availableQuantity === 0;
  const isLowStock = record.availableQuantity <= record.minimumStock;

  const matchingTypes: InventoryAlertType[] = [];
  if (isExpired) matchingTypes.push("Expired");
  if (isOutOfStock) matchingTypes.push("Out of Stock");
  if (isNearExpiry) matchingTypes.push("Near Expiry");
  if (isLowStock) matchingTypes.push("Low Stock");

  return {
    daysToExpiry,
    isExpired,
    isNearExpiry,
    isOutOfStock,
    isLowStock,
    matchingTypes,
    primaryAlertType: matchingTypes[0] ?? null,
  };
}

export const initialInventoryAlerts: InventoryAlertRecord[] = [
  // Expired batches (expiryDate < 2026-12-13)
  {
    id: "alt-001",
    itemCode: "AMX-002",
    itemName: "Amoxicillin 250mg",
    category: "Antibiotics",
    brand: "Mox",
    facility: "Chennai Central Hub",
    batchNumber: "B-AMX-2510A",
    expiryDate: "2026-11-18",
    availableQuantity: 24,
    minimumStock: 20,
    stockUnit: "Strip (10)",
    alertStatus: "Active",
  },
  {
    id: "alt-002",
    itemCode: "SYR-013",
    itemName: "Benadryl Cough Syrup",
    category: "Digestive Care",
    brand: "Benadryl",
    facility: "Madurai Pharmacy Outlet",
    batchNumber: "B-SYR-2509C",
    expiryDate: "2026-10-25",
    availableQuantity: 14,
    minimumStock: 10,
    stockUnit: "Bottle (150ml)",
    alertStatus: "Resolved",
  },
  {
    id: "alt-003",
    itemCode: "INS-019",
    itemName: "Insulin Injection 10ml",
    category: "Diabetes Care",
    brand: "Human Actrapid",
    facility: "Coimbatore DC",
    batchNumber: "B-INS-2511B",
    expiryDate: "2026-12-02",
    availableQuantity: 8,
    minimumStock: 15,
    stockUnit: "Vial (10ml)",
    alertStatus: "Active",
  },
  {
    id: "alt-004",
    itemCode: "DRP-017",
    itemName: "Herbal Immunity Drops",
    category: "Vitamins & Supplements",
    brand: "Dr. Morepen",
    facility: "Bengaluru Hub",
    batchNumber: "B-DRP-2508D",
    expiryDate: "2026-11-30",
    availableQuantity: 0,
    minimumStock: 12,
    stockUnit: "Bottle (30ml)",
    alertStatus: "Resolved",
  },

  // Near Expiry batches (within configured 30-day warning period: 2026-12-20 .. 2027-01-09)
  {
    id: "alt-005",
    itemCode: "PAR-001",
    itemName: "Paracetamol 500mg",
    category: "Analgesics",
    brand: "Calpol",
    facility: "Chennai Central Hub",
    batchNumber: "B-PAR-2601E",
    expiryDate: "2026-12-28",
    availableQuantity: 95,
    minimumStock: 50,
    stockUnit: "Strip (15)",
    alertStatus: "Active",
  },
  {
    id: "alt-006",
    itemCode: "VIT-003",
    itemName: "Vitamin C Tablets",
    category: "Vitamins & Supplements",
    brand: "Celin",
    facility: "Coimbatore DC",
    batchNumber: "B-VIT-2601N",
    expiryDate: "2027-01-04",
    availableQuantity: 64,
    minimumStock: 40,
    stockUnit: "Strip (15)",
    alertStatus: "Active",
  },
  {
    id: "alt-007",
    itemCode: "ORS-009",
    itemName: "Electral ORS Sachet",
    category: "Nutrition & Hydration",
    brand: "Electral",
    facility: "Madurai Pharmacy Outlet",
    batchNumber: "B-ORS-2601S",
    expiryDate: "2026-12-24",
    availableQuantity: 110,
    minimumStock: 80,
    stockUnit: "Sachet (21.8g)",
    alertStatus: "Active",
  },
  {
    id: "alt-008",
    itemCode: "STP-015",
    itemName: "Glucometer Test Strips",
    category: "Medical Devices",
    brand: "Accu-Chek",
    facility: "Chennai Central Hub",
    batchNumber: "B-STP-2601K",
    expiryDate: "2027-01-08",
    availableQuantity: 18,
    minimumStock: 25,
    stockUnit: "Box (50)",
    alertStatus: "Active",
  },
  {
    id: "alt-009",
    itemCode: "SAN-005",
    itemName: "Hand Sanitizer",
    category: "Hygiene & First Aid",
    brand: "Dettol",
    facility: "Bengaluru Hub",
    batchNumber: "B-SAN-2601B",
    expiryDate: "2026-12-31",
    availableQuantity: 42,
    minimumStock: 30,
    stockUnit: "Bottle (200ml)",
    alertStatus: "Resolved",
  },

  // Low Stock batches (availableQuantity > 0 && <= minimumStock, expiry > 30 days)
  {
    id: "alt-010",
    itemCode: "PAR-001",
    itemName: "Paracetamol 500mg",
    category: "Analgesics",
    brand: "Calpol",
    facility: "Madurai Pharmacy Outlet",
    batchNumber: "B-PAR-2708M",
    expiryDate: "2027-08-31",
    availableQuantity: 28,
    minimumStock: 60,
    stockUnit: "Strip (15)",
    alertStatus: "Active",
  },
  {
    id: "alt-011",
    itemCode: "AMX-002",
    itemName: "Amoxicillin 250mg",
    category: "Antibiotics",
    brand: "Mox",
    facility: "Coimbatore DC",
    batchNumber: "B-AMX-2710C",
    expiryDate: "2027-10-15",
    availableQuantity: 22,
    minimumStock: 40,
    stockUnit: "Strip (10)",
    alertStatus: "Active",
  },
  {
    id: "alt-012",
    itemCode: "PAN-007",
    itemName: "Pantoprazole 40mg",
    category: "Digestive Care",
    brand: "Pan 40",
    facility: "Bengaluru Hub",
    batchNumber: "B-PAN-2711B",
    expiryDate: "2027-11-30",
    availableQuantity: 35,
    minimumStock: 80,
    stockUnit: "Strip (15)",
    alertStatus: "Active",
  },
  {
    id: "alt-013",
    itemCode: "BPM-011",
    itemName: "Blood Pressure Monitor",
    category: "Medical Devices",
    brand: "Omron",
    facility: "Chennai Central Hub",
    batchNumber: "B-BPM-2803A",
    expiryDate: "2028-03-31",
    availableQuantity: 4,
    minimumStock: 10,
    stockUnit: "Box",
    alertStatus: "Active",
  },
  {
    id: "alt-014",
    itemCode: "GLU-004",
    itemName: "Glucose Powder",
    category: "Nutrition & Hydration",
    brand: "Glucon-D",
    facility: "Coimbatore DC",
    batchNumber: "B-GLU-2709G",
    expiryDate: "2027-09-30",
    availableQuantity: 15,
    minimumStock: 35,
    stockUnit: "Pack (500g)",
    alertStatus: "Resolved",
  },
  {
    id: "alt-015",
    itemCode: "CRM-014",
    itemName: "Antiseptic Cream 30g",
    category: "Personal Care",
    brand: "Dettol",
    facility: "Madurai Pharmacy Outlet",
    batchNumber: "B-CRM-2712D",
    expiryDate: "2027-12-15",
    availableQuantity: 12,
    minimumStock: 25,
    stockUnit: "Tube (30g)",
    alertStatus: "Active",
  },

  // Out of Stock batches (availableQuantity === 0, expiry > 30 days)
  {
    id: "alt-016",
    itemCode: "CET-008",
    itemName: "Cetirizine 10mg",
    category: "Analgesics",
    brand: "Okacet",
    facility: "Madurai Pharmacy Outlet",
    batchNumber: "B-CET-2707K",
    expiryDate: "2027-07-31",
    availableQuantity: 0,
    minimumStock: 50,
    stockUnit: "Strip (10)",
    alertStatus: "Active",
  },
  {
    id: "alt-017",
    itemCode: "MSK-012",
    itemName: "Surgical 3-Ply Face Mask",
    category: "Hygiene & First Aid",
    brand: "3M",
    facility: "Bengaluru Hub",
    batchNumber: "B-MSK-2802S",
    expiryDate: "2028-02-28",
    availableQuantity: 0,
    minimumStock: 40,
    stockUnit: "Box (50)",
    alertStatus: "Active",
  },
  {
    id: "alt-018",
    itemCode: "AZI-006",
    itemName: "Azithromycin 500mg",
    category: "Antibiotics",
    brand: "Azithral",
    facility: "Coimbatore DC",
    batchNumber: "B-AZI-2709R",
    expiryDate: "2027-09-20",
    availableQuantity: 0,
    minimumStock: 45,
    stockUnit: "Strip (5)",
    alertStatus: "Active",
  },
  {
    id: "alt-019",
    itemCode: "LTN-016",
    itemName: "Moisturizing Lotion 200ml",
    category: "Personal Care",
    brand: "Cetaphil",
    facility: "Chennai Central Hub",
    batchNumber: "B-LTN-2801L",
    expiryDate: "2028-01-31",
    availableQuantity: 0,
    minimumStock: 20,
    stockUnit: "Bottle (200ml)",
    alertStatus: "Resolved",
  },
  {
    id: "alt-020",
    itemCode: "VIT-003",
    itemName: "Vitamin C Tablets",
    category: "Vitamins & Supplements",
    brand: "Celin",
    facility: "Bengaluru Hub",
    batchNumber: "B-VIT-2710V",
    expiryDate: "2027-10-31",
    availableQuantity: 19,
    minimumStock: 35,
    stockUnit: "Strip (15)",
    alertStatus: "Active",
  },
];
