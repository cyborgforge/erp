export type FacilityType = "OFFICE" | "DISTRIBUTION_CENTER" | "WAREHOUSE" | "STORE" | "MANUFACTURING";

export interface FacilityRecord {
  facility_id: string;
  facility_code: string;
  facility_name: string;
  facility_type: FacilityType;
  description: string | null;
  parent_facility_id: string | null;
  is_storage_enabled: boolean;
  is_sales_enabled: boolean;
  is_purchase_enabled: boolean;
  is_manufacturing_enabled: boolean;
  is_active: boolean;
  address_line_1: string | null;
  address_line_2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country_code: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export const facilities: FacilityRecord[] = [
  {
    facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000001", facility_code: "SOUTH-HQ", facility_name: "South Region Office", facility_type: "OFFICE",
    description: "Regional administration and operations office.", parent_facility_id: null, is_storage_enabled: false, is_sales_enabled: false,
    is_purchase_enabled: true, is_manufacturing_enabled: false, is_active: true, address_line_1: "42 Mount Road", address_line_2: "Guindy",
    city: "Chennai", state: "Tamil Nadu", postal_code: "600032", country_code: "IN", latitude: 13.0108, longitude: 80.2126,
    created_at: "2025-10-01T09:00:00+05:30", updated_at: "2026-11-20T15:30:00+05:30", deleted_at: null,
  },
  {
    facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000002", facility_code: "CHN-DC", facility_name: "Chennai Distribution Center", facility_type: "DISTRIBUTION_CENTER",
    description: "Primary distribution hub for the south region.", parent_facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000001", is_storage_enabled: true, is_sales_enabled: false,
    is_purchase_enabled: true, is_manufacturing_enabled: false, is_active: true, address_line_1: "18 Oragadam Industrial Corridor", address_line_2: "Sriperumbudur Taluk",
    city: "Chennai", state: "Tamil Nadu", postal_code: "602105", country_code: "IN", latitude: 12.8352, longitude: 79.9753,
    created_at: "2025-10-03T09:30:00+05:30", updated_at: "2026-11-18T12:00:00+05:30", deleted_at: null,
  },
  {
    facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000003", facility_code: "CHN-WH-01", facility_name: "Chennai Main Warehouse", facility_type: "WAREHOUSE",
    description: "General inventory warehouse serving Chennai and nearby districts.", parent_facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000002", is_storage_enabled: true, is_sales_enabled: false,
    is_purchase_enabled: true, is_manufacturing_enabled: false, is_active: true, address_line_1: "Plot 12, Logistics Park", address_line_2: "Oragadam",
    city: "Chennai", state: "Tamil Nadu", postal_code: "602105", country_code: "IN", latitude: 12.8164, longitude: 79.9591,
    created_at: "2025-10-05T10:15:00+05:30", updated_at: "2026-12-01T08:40:00+05:30", deleted_at: null,
  },
  {
    facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000004", facility_code: "CHN-COLD-01", facility_name: "Chennai Cold Storage", facility_type: "WAREHOUSE",
    description: "Temperature-controlled storage for cold-chain medicines.", parent_facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000003", is_storage_enabled: true, is_sales_enabled: false,
    is_purchase_enabled: false, is_manufacturing_enabled: false, is_active: true, address_line_1: "Plot 12, Logistics Park", address_line_2: "Cold Chain Block B",
    city: "Chennai", state: "Tamil Nadu", postal_code: "602105", country_code: "IN", latitude: 12.8168, longitude: 79.9594,
    created_at: "2025-11-10T11:00:00+05:30", updated_at: "2026-11-26T09:10:00+05:30", deleted_at: null,
  },
  {
    facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000005", facility_code: "CHN-STORE-01", facility_name: "T. Nagar Pharmacy", facility_type: "STORE",
    description: "Retail pharmacy and prescription fulfillment location.", parent_facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000002", is_storage_enabled: true, is_sales_enabled: true,
    is_purchase_enabled: true, is_manufacturing_enabled: false, is_active: true, address_line_1: "10 Usman Road", address_line_2: null,
    city: "Chennai", state: "Tamil Nadu", postal_code: "600017", country_code: "IN", latitude: 13.0418, longitude: 80.2337,
    created_at: "2025-10-12T08:00:00+05:30", updated_at: "2026-12-02T17:25:00+05:30", deleted_at: null,
  },
  {
    facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000006", facility_code: "CBE-BRANCH", facility_name: "Coimbatore Branch", facility_type: "OFFICE",
    description: "Branch office coordinating local stores and vendors.", parent_facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000001", is_storage_enabled: false, is_sales_enabled: false,
    is_purchase_enabled: true, is_manufacturing_enabled: false, is_active: true, address_line_1: "225 Avinashi Road", address_line_2: "Peelamedu",
    city: "Coimbatore", state: "Tamil Nadu", postal_code: "641004", country_code: "IN", latitude: 11.0257, longitude: 77.0124,
    created_at: "2025-10-15T09:00:00+05:30", updated_at: "2026-11-29T13:15:00+05:30", deleted_at: null,
  },
  {
    facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000007", facility_code: "CBE-WH-01", facility_name: "Coimbatore Warehouse", facility_type: "WAREHOUSE",
    description: "Regional stock holding facility.", parent_facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000006", is_storage_enabled: true, is_sales_enabled: false,
    is_purchase_enabled: true, is_manufacturing_enabled: false, is_active: true, address_line_1: "14 Nehru Nagar West", address_line_2: null,
    city: "Coimbatore", state: "Tamil Nadu", postal_code: "641014", country_code: "IN", latitude: 11.0451, longitude: 77.0202,
    created_at: "2025-10-18T10:00:00+05:30", updated_at: "2026-11-28T10:00:00+05:30", deleted_at: null,
  },
  {
    facility_id: "2c8b1d2a-0e94-4c0c-a001-000000000008", facility_code: "MDU-OLD-01", facility_name: "Madurai Legacy Depot", facility_type: "WAREHOUSE",
    description: "Former depot retained for historical record lookup.", parent_facility_id: null, is_storage_enabled: false, is_sales_enabled: false,
    is_purchase_enabled: false, is_manufacturing_enabled: false, is_active: false, address_line_1: "5 Bypass Road", address_line_2: null,
    city: "Madurai", state: "Tamil Nadu", postal_code: "625016", country_code: "IN", latitude: 9.9252, longitude: 78.1198,
    created_at: "2025-07-01T09:00:00+05:30", updated_at: "2026-08-14T16:20:00+05:30", deleted_at: null,
  },
];
