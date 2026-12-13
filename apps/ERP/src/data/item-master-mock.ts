export type ItemKind = "item" | "composite";

export interface ItemMasterRecord {
  id: string;
  name: string;
  sku: string;
  kind: ItemKind;
  category: string;
  brand: string;
  manufacturer: string;
  description: string;
  baseUnit: string;
  sellingPrice: number;
  purchasePrice: number;
  mrp: number;
  onHand: number;
  reorderLevel: number;
  warehouse: string;
  hsn: string;
  gstRate: number;
  schedule: string;
  barcode: string;
  storage: string;
  updatedAt: string;
  locations: { name: string; quantity: number; batches: number }[];
  components?: { name: string; sku: string; quantity: number; unit: string }[];
}

export const itemMasterRecords: ItemMasterRecord[] = [
  {
    id: "itm-paracetamol-500",
    name: "Paracetamol 500 mg tablets",
    sku: "PH-PCM-500",
    kind: "item",
    category: "Analgesics",
    brand: "Calpol",
    manufacturer: "GSK Pharmaceuticals",
    description: "Paracetamol tablets for relief from fever and mild to moderate pain.",
    baseUnit: "Strip of 10",
    sellingPrice: 18.5,
    purchasePrice: 12.2,
    mrp: 20,
    onHand: 486,
    reorderLevel: 120,
    warehouse: "Chennai Central",
    hsn: "3004 90 99",
    gstRate: 12,
    schedule: "OTC",
    barcode: "8901234567890",
    storage: "Store below 25°C, protect from moisture.",
    updatedAt: "12 Oct 2026",
    locations: [
      { name: "Chennai Central", quantity: 312, batches: 3 },
      { name: "Coimbatore Hub", quantity: 108, batches: 2 },
      { name: "Madurai Hub", quantity: 66, batches: 1 },
    ],
  },
  {
    id: "itm-vitamin-c-500",
    name: "Vitamin C 500 mg tablets",
    sku: "PH-VTC-500",
    kind: "item",
    category: "Vitamins & supplements",
    brand: "Celin",
    manufacturer: "Abbott Healthcare",
    description: "Ascorbic acid tablets for daily vitamin C supplementation.",
    baseUnit: "Bottle of 30",
    sellingPrice: 92,
    purchasePrice: 64,
    mrp: 105,
    onHand: 84,
    reorderLevel: 100,
    warehouse: "Chennai Central",
    hsn: "2106 90 99",
    gstRate: 12,
    schedule: "OTC",
    barcode: "8902345678901",
    storage: "Store in a cool, dry place away from direct sunlight.",
    updatedAt: "10 Oct 2026",
    locations: [
      { name: "Chennai Central", quantity: 38, batches: 2 },
      { name: "Coimbatore Hub", quantity: 28, batches: 1 },
      { name: "Madurai Hub", quantity: 18, batches: 1 },
    ],
  },
  {
    id: "itm-ors-orange",
    name: "ORS powder, orange",
    sku: "PH-ORS-OR1",
    kind: "item",
    category: "Digestive care",
    brand: "Electral",
    manufacturer: "FDC Limited",
    description: "Oral rehydration salts powder sachet, orange flavour.",
    baseUnit: "Sachet",
    sellingPrice: 21,
    purchasePrice: 14.5,
    mrp: 22,
    onHand: 245,
    reorderLevel: 80,
    warehouse: "Chennai Central",
    hsn: "3004 90 99",
    gstRate: 5,
    schedule: "OTC",
    barcode: "8903456789012",
    storage: "Keep sealed and store in a dry place.",
    updatedAt: "08 Oct 2026",
    locations: [
      { name: "Chennai Central", quantity: 146, batches: 2 },
      { name: "Coimbatore Hub", quantity: 63, batches: 1 },
      { name: "Madurai Hub", quantity: 36, batches: 1 },
    ],
  },
  {
    id: "itm-amoxicillin-500",
    name: "Amoxicillin 500 mg capsules",
    sku: "PH-AMX-500",
    kind: "item",
    category: "Antibiotics",
    brand: "Mox",
    manufacturer: "Sun Pharmaceutical Industries",
    description: "Amoxicillin capsules. Dispense only against a valid prescription.",
    baseUnit: "Strip of 10",
    sellingPrice: 76,
    purchasePrice: 52,
    mrp: 84,
    onHand: 42,
    reorderLevel: 60,
    warehouse: "Chennai Central",
    hsn: "3004 10 90",
    gstRate: 12,
    schedule: "Schedule H",
    barcode: "8904567890123",
    storage: "Store below 25°C. Keep out of reach of children.",
    updatedAt: "07 Oct 2026",
    locations: [
      { name: "Chennai Central", quantity: 18, batches: 1 },
      { name: "Coimbatore Hub", quantity: 16, batches: 1 },
      { name: "Madurai Hub", quantity: 8, batches: 1 },
    ],
  },
  {
    id: "cmp-first-aid-kit",
    name: "First aid essentials kit",
    sku: "KIT-FIRST-AID-01",
    kind: "composite",
    category: "First aid",
    brand: "FluxCare",
    manufacturer: "FluxCare Pharmacy",
    description: "A ready-to-use first aid bundle for everyday minor injuries.",
    baseUnit: "Kit",
    sellingPrice: 349,
    purchasePrice: 226,
    mrp: 399,
    onHand: 28,
    reorderLevel: 12,
    warehouse: "Chennai Central",
    hsn: "3006 50 00",
    gstRate: 12,
    schedule: "Mixed contents",
    barcode: "8905678901234",
    storage: "Store in a clean, dry place. Check contents before use.",
    updatedAt: "11 Oct 2026",
    locations: [
      { name: "Chennai Central", quantity: 14, batches: 1 },
      { name: "Coimbatore Hub", quantity: 9, batches: 1 },
      { name: "Madurai Hub", quantity: 5, batches: 1 },
    ],
    components: [
      { name: "Adhesive bandages", sku: "FA-BAND-10", quantity: 10, unit: "pieces" },
      { name: "Sterile gauze pads", sku: "FA-GAUZE-05", quantity: 5, unit: "pieces" },
      { name: "Antiseptic wipes", sku: "FA-WIPE-06", quantity: 6, unit: "sachets" },
      { name: "Crepe bandage, 7.5 cm", sku: "FA-CREPE-75", quantity: 1, unit: "roll" },
    ],
  },
  {
    id: "cmp-cold-flu-pack",
    name: "Cold & flu care pack",
    sku: "KIT-COLD-FLU-01",
    kind: "composite",
    category: "Seasonal care",
    brand: "FluxCare",
    manufacturer: "FluxCare Pharmacy",
    description: "A convenient care bundle with everyday cold and hydration essentials.",
    baseUnit: "Pack",
    sellingPrice: 189,
    purchasePrice: 126,
    mrp: 215,
    onHand: 16,
    reorderLevel: 10,
    warehouse: "Chennai Central",
    hsn: "3004 90 99",
    gstRate: 12,
    schedule: "Mixed contents",
    barcode: "8906789012345",
    storage: "Follow the storage instructions for each product in the pack.",
    updatedAt: "09 Oct 2026",
    locations: [
      { name: "Chennai Central", quantity: 8, batches: 1 },
      { name: "Coimbatore Hub", quantity: 5, batches: 1 },
      { name: "Madurai Hub", quantity: 3, batches: 1 },
    ],
    components: [
      { name: "Paracetamol 500 mg tablets", sku: "PH-PCM-500", quantity: 1, unit: "strip" },
      { name: "ORS powder, orange", sku: "PH-ORS-OR1", quantity: 2, unit: "sachets" },
      { name: "Vitamin C 500 mg tablets", sku: "PH-VTC-500", quantity: 1, unit: "bottle" },
    ],
  },
];

export async function fetchItemMasterRecord(itemId: string): Promise<ItemMasterRecord | undefined> {
  // Replace this fixture lookup with an API request keyed by itemId.
  return itemMasterRecords.find((item) => item.id === itemId);
}
