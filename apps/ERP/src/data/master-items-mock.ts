export type MasterItemType = "Goods" | "Service";
export type ItemTrackingMode = "None" | "Batch" | "Serial";
export type ItemValuationMethod = "FIFO" | "WA";
export type MasterItemStatus = "ACTIVE" | "INACTIVE";

export interface MasterItem {
  item_id: string;
  item_code: string;
  item_name: string;
  item_description: string;
  item_type: MasterItemType;
  category_id: string;
  base_uom_id: string;
  purchase_uom_id: string;
  sales_uom_id: string;
  has_variants: boolean;
  tracking_mode: ItemTrackingMode;
  hsn_sac_code: string;
  tax_group_id: string;
  valuation_method: ItemValuationMethod;
  reorder_level: number;
  is_sellable: boolean;
  is_purchasable: boolean;
  is_returnable: boolean;
  status: MasterItemStatus;
  brand: string;
  manufacturer: string;
  sales_tax: number;
  sale_price: number;
  cost_price: number;
  purchase_tax: number;
  image_url: string;
  note: string;
}

export const masterItems: MasterItem[] = [
  {
    item_id: "7d3be28a-35d2-4f11-9405-000000000001", item_code: "MED-PAR-500", item_name: "Paracetamol 500 mg tablets",
    item_description: "Paracetamol tablets for relief from fever and mild to moderate pain.", item_type: "Goods", category_id: "CAT-ANALGESICS",
    base_uom_id: "UOM-TABLET", purchase_uom_id: "UOM-BOX-1000", sales_uom_id: "UOM-STRIP-10", has_variants: false,
    tracking_mode: "Batch", hsn_sac_code: "30049099", tax_group_id: "a104bb11-3b88-41b3-8e81-000000000001", valuation_method: "FIFO",
    reorder_level: 120, is_sellable: true, is_purchasable: true, is_returnable: true, status: "ACTIVE", brand: "Calpol",
    manufacturer: "GlaxoSmithKline Pharmaceuticals", sales_tax: 12, sale_price: 18.5, cost_price: 12.2, purchase_tax: 12,
    image_url: "https://assets.demo.example/items/paracetamol-500.png", note: "Store below 25°C and protect from moisture.",
  },
  {
    item_id: "7d3be28a-35d2-4f11-9405-000000000002", item_code: "MED-AMX-500", item_name: "Amoxicillin 500 mg capsules",
    item_description: "Antibiotic capsules. Dispense only against a valid prescription.", item_type: "Goods", category_id: "CAT-ANTIBIOTICS",
    base_uom_id: "UOM-CAPSULE", purchase_uom_id: "UOM-BOX-500", sales_uom_id: "UOM-STRIP-10", has_variants: false,
    tracking_mode: "Batch", hsn_sac_code: "30041090", tax_group_id: "a104bb11-3b88-41b3-8e81-000000000002", valuation_method: "FIFO",
    reorder_level: 60, is_sellable: true, is_purchasable: true, is_returnable: false, status: "ACTIVE", brand: "Mox",
    manufacturer: "Sun Pharmaceutical Industries", sales_tax: 12, sale_price: 76, cost_price: 52, purchase_tax: 12,
    image_url: "", note: "Schedule H medicine.",
  },
  {
    item_id: "7d3be28a-35d2-4f11-9405-000000000003", item_code: "SUP-VTC-500", item_name: "Vitamin C 500 mg tablets",
    item_description: "Ascorbic acid tablets for daily vitamin C supplementation.", item_type: "Goods", category_id: "CAT-VITAMINS",
    base_uom_id: "UOM-TABLET", purchase_uom_id: "UOM-CASE-24", sales_uom_id: "UOM-BOTTLE-30", has_variants: true,
    tracking_mode: "Batch", hsn_sac_code: "21069099", tax_group_id: "a104bb11-3b88-41b3-8e81-000000000003", valuation_method: "WA",
    reorder_level: 100, is_sellable: true, is_purchasable: true, is_returnable: true, status: "ACTIVE", brand: "Celin",
    manufacturer: "Abbott Healthcare", sales_tax: 12, sale_price: 92, cost_price: 64, purchase_tax: 12,
    image_url: "https://assets.demo.example/items/vitamin-c-500.png", note: "Variant sizes are maintained separately.",
  },
  {
    item_id: "7d3be28a-35d2-4f11-9405-000000000004", item_code: "MED-ORS-OR1", item_name: "ORS powder, orange",
    item_description: "Oral rehydration salts powder sachet in orange flavour.", item_type: "Goods", category_id: "CAT-DIGESTIVE-CARE",
    base_uom_id: "UOM-SACHET", purchase_uom_id: "UOM-CARTON-100", sales_uom_id: "UOM-SACHET", has_variants: false,
    tracking_mode: "Batch", hsn_sac_code: "30049099", tax_group_id: "a104bb11-3b88-41b3-8e81-000000000001", valuation_method: "FIFO",
    reorder_level: 80, is_sellable: true, is_purchasable: true, is_returnable: true, status: "ACTIVE", brand: "Electral",
    manufacturer: "FDC Limited", sales_tax: 5, sale_price: 21, cost_price: 14.5, purchase_tax: 5,
    image_url: "", note: "Keep sealed and store in a dry place.",
  },
  {
    item_id: "7d3be28a-35d2-4f11-9405-000000000005", item_code: "DEV-GLU-001", item_name: "Digital thermometer",
    item_description: "Reusable digital thermometer with replaceable battery.", item_type: "Goods", category_id: "CAT-MEDICAL-DEVICES",
    base_uom_id: "UOM-PIECE", purchase_uom_id: "UOM-BOX-20", sales_uom_id: "UOM-PIECE", has_variants: false,
    tracking_mode: "Serial", hsn_sac_code: "90251990", tax_group_id: "a104bb11-3b88-41b3-8e81-000000000004", valuation_method: "FIFO",
    reorder_level: 15, is_sellable: true, is_purchasable: true, is_returnable: true, status: "ACTIVE", brand: "Dr. Morepen",
    manufacturer: "Morepen Laboratories", sales_tax: 18, sale_price: 225, cost_price: 148, purchase_tax: 18,
    image_url: "https://assets.demo.example/items/digital-thermometer.png", note: "Serial number captured at goods receipt.",
  },
  {
    item_id: "7d3be28a-35d2-4f11-9405-000000000006", item_code: "SRV-CONSULT-01", item_name: "Pharmacist consultation",
    item_description: "Scheduled pharmacist consultation service.", item_type: "Service", category_id: "CAT-PHARMACY-SERVICES",
    base_uom_id: "UOM-SESSION", purchase_uom_id: "UOM-SESSION", sales_uom_id: "UOM-SESSION", has_variants: false,
    tracking_mode: "None", hsn_sac_code: "999312", tax_group_id: "a104bb11-3b88-41b3-8e81-000000000005", valuation_method: "WA",
    reorder_level: 0, is_sellable: true, is_purchasable: false, is_returnable: false, status: "ACTIVE", brand: "FluxCare",
    manufacturer: "FluxCare Pharmacy", sales_tax: 18, sale_price: 250, cost_price: 0, purchase_tax: 0,
    image_url: "", note: "Inventory tracking is not applicable to services.",
  },
  {
    item_id: "7d3be28a-35d2-4f11-9405-000000000007", item_code: "MED-INS-10", item_name: "Insulin injection 10 ml",
    item_description: "Refrigerated insulin vial for prescription dispensing.", item_type: "Goods", category_id: "CAT-DIABETES-CARE",
    base_uom_id: "UOM-ML", purchase_uom_id: "UOM-BOX-10", sales_uom_id: "UOM-VIAL-10ML", has_variants: false,
    tracking_mode: "Batch", hsn_sac_code: "30043110", tax_group_id: "a104bb11-3b88-41b3-8e81-000000000006", valuation_method: "WA",
    reorder_level: 25, is_sellable: true, is_purchasable: true, is_returnable: false, status: "ACTIVE", brand: "Human Actrapid",
    manufacturer: "Novo Nordisk India", sales_tax: 5, sale_price: 165, cost_price: 132, purchase_tax: 5,
    image_url: "", note: "Cold-chain storage required.",
  },
  {
    item_id: "7d3be28a-35d2-4f11-9405-000000000008", item_code: "SUP-OLD-001", item_name: "Legacy glucose powder",
    item_description: "Discontinued glucose powder listing retained for historical references.", item_type: "Goods", category_id: "CAT-NUTRITION",
    base_uom_id: "UOM-GRAM", purchase_uom_id: "UOM-CASE-12", sales_uom_id: "UOM-PACK-100G", has_variants: false,
    tracking_mode: "None", hsn_sac_code: "17023010", tax_group_id: "a104bb11-3b88-41b3-8e81-000000000003", valuation_method: "FIFO",
    reorder_level: 0, is_sellable: false, is_purchasable: false, is_returnable: false, status: "INACTIVE", brand: "FluxCare",
    manufacturer: "FluxCare Pharmacy", sales_tax: 5, sale_price: 0, cost_price: 0, purchase_tax: 5,
    image_url: "", note: "Inactive demo item.",
  },
];
