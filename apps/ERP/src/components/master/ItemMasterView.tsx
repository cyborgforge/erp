"use client";

import { useMemo, useState } from "react";
import { Boxes, CheckCircle2, Layers, PauseCircle } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { Input } from "@erp/ui/components/Input";
import { formatINR } from "@erp/ui/lib/format-currency";
import { MasterListLayout } from "@/components/master/MasterListLayout";
import { MasterRecordDialog } from "@/components/master/MasterRecordDialog";
import { initialItems } from "@/data/items";
import { useMasterListState } from "@/hooks/useMasterListState";
import { downloadCsv, type CsvColumn } from "@/lib/export-csv";
import type {
  ItemRecord,
  ItemType,
  MasterFilterConfig,
  MasterSummaryCardItem,
  RecordStatus,
} from "@/types/master";

type ItemFilterKey = "category" | "brand" | "itemType";
type DialogState =
  | { mode: "view"; item: ItemRecord }
  | { mode: "edit"; item: ItemRecord }
  | { mode: "create" }
  | null;

const ITEM_TYPE_OPTIONS: ItemType[] = [
  "Medicine",
  "Supplement",
  "Consumable",
  "Medical Device",
  "Personal Care",
];

const STATUS_BADGE: Record<RecordStatus, { label: string; variant: BadgeVariant }> = {
  Active: { label: "Active", variant: "success" },
  Inactive: { label: "Inactive", variant: "neutral" },
};

const ITEM_TYPE_BADGE: Record<ItemType, BadgeVariant> = {
  Medicine: "info",
  Supplement: "success",
  Consumable: "neutral",
  "Medical Device": "warning",
  "Personal Care": "neutral",
};

const CSV_COLUMNS: CsvColumn<ItemRecord>[] = [
  { header: "Item Code", value: (item) => item.itemCode },
  { header: "Item Name", value: (item) => item.itemName },
  { header: "Category", value: (item) => item.category },
  { header: "Brand", value: (item) => item.brand },
  { header: "Item Type", value: (item) => item.itemType },
  { header: "Unit", value: (item) => item.unit },
  { header: "Barcode", value: (item) => item.barcode },
  { header: "HSN Code", value: (item) => item.hsnCode },
  { header: "Selling Price", value: (item) => item.sellingPrice.toFixed(2) },
  { header: "Tax (%)", value: (item) => item.taxRate },
  { header: "Status", value: (item) => item.status },
];

interface ItemFormState {
  itemCode: string;
  itemName: string;
  category: string;
  brand: string;
  itemType: ItemType;
  unit: string;
  barcode: string;
  hsnCode: string;
  sellingPrice: string;
  costPrice: string;
  taxRate: string;
  reorderLevel: string;
  status: RecordStatus;
  description: string;
}

function toFormState(item?: ItemRecord): ItemFormState {
  if (!item) {
    return {
      itemCode: "",
      itemName: "",
      category: "",
      brand: "",
      itemType: "Medicine",
      unit: "Strip (10)",
      barcode: "",
      hsnCode: "30049099",
      sellingPrice: "",
      costPrice: "",
      taxRate: "12",
      reorderLevel: "50",
      status: "Active",
      description: "",
    };
  }

  return {
    itemCode: item.itemCode,
    itemName: item.itemName,
    category: item.category,
    brand: item.brand,
    itemType: item.itemType,
    unit: item.unit,
    barcode: item.barcode,
    hsnCode: item.hsnCode,
    sellingPrice: String(item.sellingPrice),
    costPrice: String(item.costPrice),
    taxRate: String(item.taxRate),
    reorderLevel: String(item.reorderLevel),
    status: item.status,
    description: item.description,
  };
}

export function ItemMasterView() {
  const [dialogState, setDialogState] = useState<DialogState>(null);
  const [formState, setFormState] = useState<ItemFormState>(() => toFormState());
  const [formError, setFormError] = useState<string | null>(null);

  const filterConfigs = useMemo<MasterFilterConfig<ItemRecord, ItemFilterKey>[]>(() => {
    const categories = [...new Set(initialItems.map((item) => item.category))].sort();
    const brands = [...new Set(initialItems.map((item) => item.brand))].sort();

    return [
      {
        id: "category",
        label: "Category",
        allLabel: "All categories",
        options: categories.map((category) => ({ value: category, label: category })),
        getValue: (item) => item.category,
      },
      {
        id: "brand",
        label: "Brand",
        allLabel: "All brands",
        options: brands.map((brand) => ({ value: brand, label: brand })),
        getValue: (item) => item.brand,
      },
      {
        id: "itemType",
        label: "Item Type",
        allLabel: "All item types",
        options: ITEM_TYPE_OPTIONS.map((itemType) => ({
          value: itemType,
          label: itemType,
        })),
        getValue: (item) => item.itemType,
      },
    ];
  }, []);

  const getSearchText = useMemo(
    () => (item: ItemRecord) => [
      item.itemCode,
      item.itemName,
      item.brand,
      item.category,
      item.barcode,
    ],
    [],
  );

  const {
    records,
    filteredRecords,
    activeTab,
    setActiveTab,
    search,
    setSearch,
    filters,
    setFilterValue,
    hasActiveFilters,
    resetFilters,
    feedback,
    setFeedback,
    toggleRecordStatus,
    bulkUpdateStatus,
    upsertRecord,
    resetRecordsToInitial,
  } = useMasterListState<ItemRecord, ItemFilterKey>({
    initialData: initialItems,
    filterConfigs,
    getSearchText,
  });

  const dynamicFilterConfigs = useMemo<
    MasterFilterConfig<ItemRecord, ItemFilterKey>[]
  >(() => {
    const categories = [...new Set(records.map((item) => item.category))].sort();
    const brands = [...new Set(records.map((item) => item.brand))].sort();

    return [
      {
        id: "category",
        label: "Category",
        allLabel: "All categories",
        options: categories.map((category) => ({ value: category, label: category })),
        getValue: (item) => item.category,
      },
      {
        id: "brand",
        label: "Brand",
        allLabel: "All brands",
        options: brands.map((brand) => ({ value: brand, label: brand })),
        getValue: (item) => item.brand,
      },
      {
        id: "itemType",
        label: "Item Type",
        allLabel: "All item types",
        options: ITEM_TYPE_OPTIONS.map((itemType) => ({
          value: itemType,
          label: itemType,
        })),
        getValue: (item) => item.itemType,
      },
    ];
  }, [records]);

  const counts = useMemo(() => {
    const active = records.filter((item) => item.status === "Active").length;
    const inactive = records.length - active;
    const categoriesCount = new Set(records.map((item) => item.category)).size;
    return {
      total: records.length,
      active,
      inactive,
      categoriesCount,
    };
  }, [records]);

  const summaryCards: MasterSummaryCardItem[] = [
    {
      id: "total-items",
      label: "Total Items",
      value: counts.total,
      description: "Catalog SKUs across modules",
      icon: <Boxes size={14} />,
      iconClassName: "bg-[#EEF4FF] text-[#0B57D0]",
    },
    {
      id: "active-items",
      label: "Active Items",
      value: counts.active,
      description: "Available for sales & billing",
      icon: <CheckCircle2 size={14} />,
      iconClassName: "bg-[#EDF8F1] text-[#18794E]",
    },
    {
      id: "inactive-items",
      label: "Inactive Items",
      value: counts.inactive,
      description: "Discontinued or archived SKUs",
      icon: <PauseCircle size={14} />,
      iconClassName: "bg-[#F1F3F6] text-[#64748B]",
    },
    {
      id: "total-categories",
      label: "Total Categories",
      value: counts.categoriesCount,
      description: "Active product groups",
      icon: <Layers size={14} />,
      iconClassName: "bg-[#FFF5E5] text-[#A16207]",
    },
  ];

  const openCreateDialog = () => {
    setFormState(toFormState());
    setFormError(null);
    setDialogState({ mode: "create" });
  };

  const openEditDialog = (item: ItemRecord) => {
    setFormState(toFormState(item));
    setFormError(null);
    setDialogState({ mode: "edit", item });
  };

  const openViewDialog = (item: ItemRecord) => {
    setFormError(null);
    setDialogState({ mode: "view", item });
  };

  const handleSaveForm = (event: React.FormEvent) => {
    event.preventDefault();
    const itemCode = formState.itemCode.trim().toUpperCase();
    const itemName = formState.itemName.trim();
    const category = formState.category.trim();
    const brand = formState.brand.trim();
    const unit = formState.unit.trim();
    const sellingPrice = Number(formState.sellingPrice);
    const costPrice = Number(formState.costPrice || "0");
    const taxRate = Number(formState.taxRate || "0");
    const reorderLevel = Number(formState.reorderLevel || "0");

    if (!itemCode || !itemName || !category || !brand || !unit) {
      setFormError("Item code, name, category, brand, and unit are required.");
      return;
    }

    if (Number.isNaN(sellingPrice) || sellingPrice < 0) {
      setFormError("Enter a valid non-negative selling price.");
      return;
    }

    const duplicateCode = records.some(
      (existing) =>
        existing.itemCode.toUpperCase() === itemCode &&
        (dialogState?.mode !== "edit" || existing.id !== dialogState.item.id),
    );
    if (duplicateCode) {
      setFormError(`Item code "${itemCode}" already exists.`);
      return;
    }

    const nextRecord: ItemRecord = {
      id:
        dialogState?.mode === "edit"
          ? dialogState.item.id
          : `item-${itemCode.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      itemCode,
      itemName,
      category,
      brand,
      itemType: formState.itemType,
      unit,
      barcode: formState.barcode.trim() || `890${Date.now().toString().slice(-10)}`,
      hsnCode: formState.hsnCode.trim() || "30049099",
      sellingPrice,
      costPrice: Number.isNaN(costPrice) ? 0 : costPrice,
      taxRate: Number.isNaN(taxRate) ? 0 : taxRate,
      reorderLevel: Number.isNaN(reorderLevel) ? 0 : reorderLevel,
      status: formState.status,
      description: formState.description.trim(),
    };

    upsertRecord(
      nextRecord,
      dialogState?.mode === "edit" ? "edit" : "create",
      `${nextRecord.itemCode} (${nextRecord.itemName})`,
    );
    setDialogState(null);
  };

  const columns: DataTableColumn<ItemRecord>[] = [
    {
      id: "itemCode",
      header: "Item Code",
      width: "120px",
      hideable: false,
      sortValue: (item) => item.itemCode,
      cell: (item) => (
        <button
          type="button"
          onClick={() => openViewDialog(item)}
          className="whitespace-nowrap font-mono text-[12px] font-semibold text-[#0B57D0] hover:underline"
        >
          {item.itemCode}
        </button>
      ),
    },
    {
      id: "itemName",
      header: "Item Name",
      width: "220px",
      hideable: false,
      sortValue: (item) => item.itemName,
      cell: (item) => (
        <div className="min-w-0">
          <p className="truncate text-[12px] font-medium text-[#273142]">
            {item.itemName}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-[#8993A4]">
            {item.barcode}
          </p>
        </div>
      ),
    },
    {
      id: "category",
      header: "Category",
      sortValue: (item) => item.category,
      cell: (item) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {item.category}
        </span>
      ),
    },
    {
      id: "brand",
      header: "Brand",
      sortValue: (item) => item.brand,
      cell: (item) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {item.brand}
        </span>
      ),
    },
    {
      id: "itemType",
      header: "Item Type",
      sortValue: (item) => item.itemType,
      cell: (item) => (
        <Badge variant={ITEM_TYPE_BADGE[item.itemType]} size="xs">
          {item.itemType}
        </Badge>
      ),
    },
    {
      id: "unit",
      header: "Unit",
      sortValue: (item) => item.unit,
      cell: (item) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {item.unit}
        </span>
      ),
    },
    {
      id: "sellingPrice",
      header: "Selling Price",
      align: "right",
      sortValue: (item) => item.sellingPrice,
      cell: (item) => (
        <span className="whitespace-nowrap text-[12px] font-medium tabular-nums text-[#273142]">
          {formatINR(item.sellingPrice)}
        </span>
      ),
    },
    {
      id: "taxRate",
      header: "Tax",
      align: "right",
      sortValue: (item) => item.taxRate,
      cell: (item) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {item.taxRate}%
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortValue: (item) => item.status,
      cell: (item) => (
        <Badge variant={STATUS_BADGE[item.status].variant} size="xs" dot>
          {STATUS_BADGE[item.status].label}
        </Badge>
      ),
    },
  ];

  const activeDialogItem =
    dialogState && dialogState.mode !== "create"
      ? records.find((item) => item.id === dialogState.item.id) ?? dialogState.item
      : null;

  return (
    <MasterListLayout<ItemRecord, ItemFilterKey>
      title="Item Master"
      primaryActionLabel="+ New item"
      onPrimaryAction={openCreateDialog}
      onExportCsv={() => {
        downloadCsv("item-master.csv", filteredRecords, CSV_COLUMNS);
        setFeedback({
          type: "info",
          message: `Exported ${filteredRecords.length} item records to CSV.`,
        });
      }}
      onRefresh={resetRecordsToInitial}
      summaryCards={summaryCards}
      tabs={[
        { id: "all", label: "All Items", count: counts.total },
        { id: "active", label: "Active", count: counts.active },
        { id: "inactive", label: "Inactive", count: counts.inactive },
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search item code, name, brand, category or barcode"
      filterConfigs={dynamicFilterConfigs}
      filterValues={filters}
      onFilterChange={setFilterValue}
      hasActiveFilters={hasActiveFilters}
      onResetFilters={resetFilters}
      columns={columns}
      data={filteredRecords}
      getRowId={(item) => item.id}
      stickyColumnId="itemCode"
      pageSize={8}
      emptyLabel="No items match your current search or filter criteria."
      rowActions={(item) => [
        {
          id: "view",
          label: "View",
          onSelect: () => openViewDialog(item),
        },
        {
          id: "edit",
          label: "Edit",
          onSelect: () => openEditDialog(item),
        },
        {
          id: "toggle-status",
          label: item.status === "Active" ? "Deactivate" : "Activate",
          onSelect: () =>
            toggleRecordStatus(item.id, (row) => `${row.itemCode} (${row.itemName})`),
        },
      ]}
      bulkActions={[
        {
          id: "bulk-activate",
          label: "Activate selected",
          onSelect: (selected) =>
            bulkUpdateStatus(
              selected.map((row) => row.id),
              "Active",
              "items",
            ),
        },
        {
          id: "bulk-deactivate",
          label: "Deactivate selected",
          onSelect: (selected) =>
            bulkUpdateStatus(
              selected.map((row) => row.id),
              "Inactive",
              "items",
            ),
        },
        {
          id: "bulk-export",
          label: "Export selected",
          onSelect: (selected) => {
            downloadCsv("item-master-selected.csv", selected, CSV_COLUMNS);
            setFeedback({
              type: "info",
              message: `Exported ${selected.length} selected items to CSV.`,
            });
          },
        },
      ]}
      feedback={feedback}
      onDismissFeedback={() => setFeedback(null)}
    >
      {/* View / Edit / Create Item Dialog */}
      <MasterRecordDialog
        open={dialogState !== null}
        onOpenChange={(open) => {
          if (!open) setDialogState(null);
        }}
        title={
          dialogState?.mode === "create"
            ? "New Item"
            : dialogState?.mode === "edit"
              ? `Edit ${activeDialogItem?.itemCode ?? "Item"}`
              : activeDialogItem?.itemName ?? "Item Details"
        }
        subtitle={
          dialogState?.mode === "view"
            ? `${activeDialogItem?.itemCode ?? ""} · Barcode ${activeDialogItem?.barcode ?? ""}`
            : "Manage item catalog attributes, pricing, and tax details."
        }
        headerBadge={
          dialogState?.mode === "view" && activeDialogItem ? (
            <Badge
              variant={STATUS_BADGE[activeDialogItem.status].variant}
              size="xs"
              dot
            >
              {activeDialogItem.status}
            </Badge>
          ) : undefined
        }
        footer={
          dialogState?.mode === "view" && activeDialogItem ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="xs"
                label={
                  activeDialogItem.status === "Active"
                    ? "Deactivate"
                    : "Activate"
                }
                onClick={() =>
                  toggleRecordStatus(
                    activeDialogItem.id,
                    (row) => `${row.itemCode} (${row.itemName})`,
                  )
                }
              />
              <Button
                type="button"
                variant="primary"
                size="xs"
                label="Edit item"
                onClick={() => openEditDialog(activeDialogItem)}
              />
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                size="xs"
                label="Cancel"
                onClick={() => setDialogState(null)}
              />
              <Button
                type="submit"
                form="item-master-form"
                variant="primary"
                size="xs"
                label={
                  dialogState?.mode === "edit" ? "Save changes" : "Create item"
                }
              />
            </>
          )
        }
      >
        {dialogState?.mode === "view" && activeDialogItem ? (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] text-[#7A8799]">Item Code</dt>
                <dd className="mt-1 font-mono text-[13px] font-semibold text-[#273142]">
                  {activeDialogItem.itemCode}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Item Name</dt>
                <dd className="mt-1 text-[13px] font-medium text-[#273142]">
                  {activeDialogItem.itemName}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Category</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogItem.category}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Brand</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogItem.brand}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Item Type</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogItem.itemType}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Unit</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogItem.unit}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Selling Price</dt>
                <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">
                  {formatINR(activeDialogItem.sellingPrice)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Cost Price</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#475569]">
                  {formatINR(activeDialogItem.costPrice)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">GST Tax Rate</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#273142]">
                  {activeDialogItem.taxRate}%
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">HSN Code</dt>
                <dd className="mt-1 font-mono text-[13px] text-[#475569]">
                  {activeDialogItem.hsnCode}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Barcode</dt>
                <dd className="mt-1 font-mono text-[13px] text-[#475569]">
                  {activeDialogItem.barcode}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Reorder Level</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#475569]">
                  {activeDialogItem.reorderLevel}
                </dd>
              </div>
            </dl>
            {activeDialogItem.description && (
              <div className="rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] p-3">
                <p className="text-[11px] font-medium text-[#475569]">
                  Description
                </p>
                <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                  {activeDialogItem.description}
                </p>
              </div>
            )}
          </div>
        ) : (
          <form
            id="item-master-form"
            onSubmit={handleSaveForm}
            className="space-y-3"
          >
            {formError && (
              <p
                role="alert"
                className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[11px] text-[#DC2626]"
              >
                {formError}
              </p>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="Item Code *"
                size="sm"
                value={formState.itemCode}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    itemCode: event.target.value,
                  }))
                }
                placeholder="e.g. PAR-001"
              />
              <Input
                label="Item Name *"
                size="sm"
                value={formState.itemName}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    itemName: event.target.value,
                  }))
                }
                placeholder="e.g. Paracetamol 500mg"
              />
              <Input
                label="Category *"
                size="sm"
                value={formState.category}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
                placeholder="e.g. Analgesics"
              />
              <Input
                label="Brand *"
                size="sm"
                value={formState.brand}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    brand: event.target.value,
                  }))
                }
                placeholder="e.g. Calpol"
              />
              <div>
                <label
                  htmlFor="item-type-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Item Type *
                </label>
                <select
                  id="item-type-select"
                  value={formState.itemType}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      itemType: event.target.value as ItemType,
                    }))
                  }
                  className="h-8 w-full rounded-[6px] border border-[#E1E5EB] bg-white px-2.5 text-[12px] text-[#273142] outline-none focus:border-[#0B57D0]"
                >
                  {ITEM_TYPE_OPTIONS.map((typeOption) => (
                    <option key={typeOption} value={typeOption}>
                      {typeOption}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Unit *"
                size="sm"
                value={formState.unit}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    unit: event.target.value,
                  }))
                }
                placeholder="e.g. Strip (15)"
              />
              <Input
                label="Selling Price (INR) *"
                size="sm"
                type="number"
                step="0.01"
                min="0"
                value={formState.sellingPrice}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    sellingPrice: event.target.value,
                  }))
                }
              />
              <Input
                label="Tax Rate (%)"
                size="sm"
                type="number"
                step="0.1"
                min="0"
                value={formState.taxRate}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    taxRate: event.target.value,
                  }))
                }
              />
              <Input
                label="Barcode"
                size="sm"
                value={formState.barcode}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    barcode: event.target.value,
                  }))
                }
                placeholder="EAN-13 barcode"
              />
              <div>
                <label
                  htmlFor="item-status-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Status
                </label>
                <select
                  id="item-status-select"
                  value={formState.status}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      status: event.target.value as RecordStatus,
                    }))
                  }
                  className="h-8 w-full rounded-[6px] border border-[#E1E5EB] bg-white px-2.5 text-[12px] text-[#273142] outline-none focus:border-[#0B57D0]"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div>
              <label
                htmlFor="item-description-input"
                className="mb-1.5 block text-[14px] font-medium text-[#334155]"
              >
                Description
              </label>
              <textarea
                id="item-description-input"
                rows={2}
                value={formState.description}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Optional formulation or storage notes"
                className="w-full rounded-[6px] border border-[#E1E5EB] bg-white px-2.5 py-1.5 text-[12px] text-[#273142] outline-none focus:border-[#0B57D0]"
              />
            </div>
          </form>
        )}
      </MasterRecordDialog>
    </MasterListLayout>
  );
}
