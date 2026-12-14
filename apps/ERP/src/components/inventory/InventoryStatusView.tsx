"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  PackageX,
} from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { Input } from "@erp/ui/components/Input";
import { formatINR } from "@erp/ui/lib/format-currency";
import { MasterListLayout } from "@/components/master/MasterListLayout";
import { MasterRecordDialog } from "@/components/master/MasterRecordDialog";
import {
  deriveStockStatus,
  initialInventoryStatus,
} from "@/data/inventory-status";
import { useMasterListState } from "@/hooks/useMasterListState";
import { downloadCsv, type CsvColumn } from "@/lib/export-csv";
import type {
  InventoryStatusRecord,
  InventoryTabId,
  MasterFilterConfig,
  MasterSummaryCardItem,
  StockStatus,
} from "@/types/master";

type InventoryFilterKey = "facility" | "category" | "brand";

type DialogState =
  | { mode: "view-item"; record: InventoryStatusRecord }
  | { mode: "stock-details"; record: InventoryStatusRecord }
  | { mode: "movements"; record: InventoryStatusRecord }
  | { mode: "adjust"; record: InventoryStatusRecord }
  | null;

const STOCK_STATUS_BADGE: Record<StockStatus, BadgeVariant> = {
  "In Stock": "success",
  "Out of Stock": "warning",
  "Negative Stock": "danger",
};

const CSV_COLUMNS: CsvColumn<InventoryStatusRecord>[] = [
  { header: "Item Code", value: (r) => r.itemCode },
  { header: "Item Name", value: (r) => r.itemName },
  { header: "Category", value: (r) => r.category },
  { header: "Brand", value: (r) => r.brand },
  { header: "Facility", value: (r) => r.facility },
  { header: "Total Quantity", value: (r) => r.totalQuantity },
  { header: "Reserved Quantity", value: (r) => r.reservedQuantity },
  { header: "Available Quantity", value: (r) => r.availableQuantity },
  { header: "Stock Unit", value: (r) => r.stockUnit },
  { header: "Stock Value", value: (r) => r.stockValue.toFixed(2) },
  {
    header: "Stock Status",
    value: (r) => deriveStockStatus(r.availableQuantity),
  },
];

function matchInventoryTab(
  record: InventoryStatusRecord,
  tabId: InventoryTabId,
): boolean {
  switch (tabId) {
    case "in-stock":
      return record.availableQuantity > 0;
    case "out-of-stock":
      return record.availableQuantity === 0;
    case "negative-stock":
      return record.availableQuantity < 0;
    case "all":
    default:
      return true;
  }
}

export function InventoryStatusView() {
  const [dialogState, setDialogState] = useState<DialogState>(null);
  const [selectedAdjustId, setSelectedAdjustId] = useState<string>(
    initialInventoryStatus[0]?.id ?? "",
  );
  const [adjustTotalQty, setAdjustTotalQty] = useState("");
  const [adjustReservedQty, setAdjustReservedQty] = useState("");
  const [adjustError, setAdjustError] = useState<string | null>(null);

  const initialFilterConfigs = useMemo<
    MasterFilterConfig<InventoryStatusRecord, InventoryFilterKey>[]
  >(() => {
    const facilities = [
      ...new Set(initialInventoryStatus.map((r) => r.facility)),
    ].sort();
    const categories = [
      ...new Set(initialInventoryStatus.map((r) => r.category)),
    ].sort();
    const brands = [
      ...new Set(initialInventoryStatus.map((r) => r.brand)),
    ].sort();

    return [
      {
        id: "facility",
        label: "Facility",
        allLabel: "All facilities",
        options: facilities.map((f) => ({ value: f, label: f })),
        getValue: (r) => r.facility,
      },
      {
        id: "category",
        label: "Category",
        allLabel: "All categories",
        options: categories.map((c) => ({ value: c, label: c })),
        getValue: (r) => r.category,
      },
      {
        id: "brand",
        label: "Brand",
        allLabel: "All brands",
        options: brands.map((b) => ({ value: b, label: b })),
        getValue: (r) => r.brand,
      },
    ];
  }, []);

  const getSearchText = useMemo(
    () => (r: InventoryStatusRecord) => [
      r.itemCode,
      r.itemName,
      r.category,
      r.brand,
      r.facility,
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
    upsertRecord,
    resetRecordsToInitial,
  } = useMasterListState<
    InventoryStatusRecord,
    InventoryFilterKey,
    InventoryTabId
  >({
    initialData: initialInventoryStatus,
    filterConfigs: initialFilterConfigs,
    getSearchText,
    defaultTab: "all",
    matchTab: matchInventoryTab,
  });

  const counts = useMemo(() => {
    const inStock = records.filter((r) => r.availableQuantity > 0).length;
    const outOfStock = records.filter((r) => r.availableQuantity === 0).length;
    const negativeStock = records.filter((r) => r.availableQuantity < 0).length;
    const totalValuation = records.reduce((sum, r) => sum + r.stockValue, 0);

    return {
      total: records.length,
      inStock,
      outOfStock,
      negativeStock,
      totalValuation,
    };
  }, [records]);

  const summaryCards: MasterSummaryCardItem[] = [
    {
      id: "total-stock-items",
      label: "Total Stock Items",
      value: counts.total,
      description: `${formatINR(counts.totalValuation)} total inventory value`,
      icon: <Boxes size={14} />,
      iconClassName: "bg-[#EEF4FF] text-[#0B57D0]",
    },
    {
      id: "in-stock-items",
      label: "In Stock Items",
      value: counts.inStock,
      description: "Available quantity greater than 0",
      icon: <CheckCircle2 size={14} />,
      iconClassName: "bg-[#EDF8F1] text-[#18794E]",
    },
    {
      id: "out-of-stock-items",
      label: "Out of Stock Items",
      value: counts.outOfStock,
      description: "Available quantity equals 0",
      icon: <PackageX size={14} />,
      iconClassName: "bg-[#FFF5E5] text-[#A16207]",
    },
    {
      id: "negative-stock-items",
      label: "Negative Stock Items",
      value: counts.negativeStock,
      description: "Available quantity below 0",
      icon: <AlertTriangle size={14} />,
      iconClassName: "bg-[#FFF0F0] text-[#DC2626]",
    },
  ];

  const openAdjustDialog = (record: InventoryStatusRecord) => {
    setSelectedAdjustId(record.id);
    setAdjustTotalQty(String(record.totalQuantity));
    setAdjustReservedQty(String(record.reservedQuantity));
    setAdjustError(null);
    setDialogState({ mode: "adjust", record });
  };

  const handleSelectAdjustRecord = (recordId: string) => {
    setSelectedAdjustId(recordId);
    const target = records.find((r) => r.id === recordId);
    if (target) {
      setAdjustTotalQty(String(target.totalQuantity));
      setAdjustReservedQty(String(target.reservedQuantity));
      setAdjustError(null);
    }
  };

  const handleSaveAdjustment = (event: React.FormEvent) => {
    event.preventDefault();
    const target = records.find((r) => r.id === selectedAdjustId);
    if (!target) return;

    const totalQuantity = Number(adjustTotalQty);
    const reservedQuantity = Number(adjustReservedQty);

    if (
      Number.isNaN(totalQuantity) ||
      Number.isNaN(reservedQuantity) ||
      !Number.isInteger(totalQuantity) ||
      !Number.isInteger(reservedQuantity) ||
      reservedQuantity < 0
    ) {
      setAdjustError(
        "Enter valid integer quantities (reserved quantity cannot be negative).",
      );
      return;
    }

    const availableQuantity = totalQuantity - reservedQuantity;
    const stockValue = Math.max(0, Math.round(totalQuantity * target.unitCost));
    const nowLabel = "2026-12-14 01:45";

    const updated: InventoryStatusRecord = {
      ...target,
      totalQuantity,
      reservedQuantity,
      availableQuantity,
      stockValue,
      lastUpdated: nowLabel,
      recentMovements: [
        {
          id: `m-${Date.now()}`,
          date: "2026-12-14",
          type: "Adjustment",
          reference: `ADJ-${Date.now().toString().slice(-4)}`,
          quantityChange: availableQuantity - target.availableQuantity,
        },
        ...target.recentMovements,
      ],
    };

    upsertRecord(
      updated,
      "edit",
      `Stock adjusted for ${updated.itemCode} at ${updated.facility}`,
    );
    setDialogState(null);
  };

  const columns: DataTableColumn<InventoryStatusRecord>[] = [
    {
      id: "itemCode",
      header: "Item Code",
      width: "115px",
      hideable: false,
      sortValue: (r) => r.itemCode,
      cell: (r) => (
        <button
          type="button"
          onClick={() => setDialogState({ mode: "view-item", record: r })}
          className="whitespace-nowrap font-mono text-[12px] font-semibold text-[#0B57D0] hover:underline"
        >
          {r.itemCode}
        </button>
      ),
    },
    {
      id: "itemName",
      header: "Item Name",
      width: "210px",
      hideable: false,
      sortValue: (r) => r.itemName,
      cell: (r) => (
        <div className="min-w-0">
          <p className="truncate text-[12px] font-medium text-[#273142]">
            {r.itemName}
          </p>
          <p className="mt-0.5 text-[10px] text-[#8993A4]">{r.brand}</p>
        </div>
      ),
    },
    {
      id: "category",
      header: "Category",
      sortValue: (r) => r.category,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {r.category}
        </span>
      ),
    },
    {
      id: "facility",
      header: "Facility",
      sortValue: (r) => r.facility,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {r.facility}
        </span>
      ),
    },
    {
      id: "totalQuantity",
      header: "Total Quantity",
      align: "right",
      sortValue: (r) => r.totalQuantity,
      cell: (r) => (
        <span
          className={`whitespace-nowrap text-[12px] tabular-nums ${
            r.totalQuantity < 0 ? "font-medium text-[#DC2626]" : "text-[#475569]"
          }`}
        >
          {r.totalQuantity}
        </span>
      ),
    },
    {
      id: "reservedQuantity",
      header: "Reserved Quantity",
      align: "right",
      sortValue: (r) => r.reservedQuantity,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {r.reservedQuantity}
        </span>
      ),
    },
    {
      id: "availableQuantity",
      header: "Available Quantity",
      align: "right",
      sortValue: (r) => r.availableQuantity,
      cell: (r) => (
        <span
          className={`whitespace-nowrap text-[12px] font-semibold tabular-nums ${
            r.availableQuantity < 0
              ? "text-[#DC2626]"
              : r.availableQuantity === 0
                ? "text-[#A16207]"
                : "text-[#18794E]"
          }`}
        >
          {r.availableQuantity}
        </span>
      ),
    },
    {
      id: "stockUnit",
      header: "Stock Unit",
      sortValue: (r) => r.stockUnit,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {r.stockUnit}
        </span>
      ),
    },
    {
      id: "stockValue",
      header: "Stock Value",
      align: "right",
      sortValue: (r) => r.stockValue,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] font-medium tabular-nums text-[#273142]">
          {formatINR(r.stockValue)}
        </span>
      ),
    },
    {
      id: "stockStatus",
      header: "Stock Status",
      sortValue: (r) => deriveStockStatus(r.availableQuantity),
      cell: (r) => {
        const status = deriveStockStatus(r.availableQuantity);
        return (
          <Badge variant={STOCK_STATUS_BADGE[status]} size="xs" dot>
            {status}
          </Badge>
        );
      },
    },
  ];

  const activeRecord =
    dialogState && dialogState.record
      ? records.find((r) => r.id === dialogState.record.id) ??
        dialogState.record
      : null;

  return (
    <MasterListLayout<InventoryStatusRecord, InventoryFilterKey, InventoryTabId>
      title="Inventory Status"
      primaryActionLabel="Adjust stock"
      onPrimaryAction={() => {
        const defaultTarget = filteredRecords[0] ?? records[0];
        if (defaultTarget) openAdjustDialog(defaultTarget);
      }}
      onExportCsv={() => {
        downloadCsv("inventory-status.csv", filteredRecords, CSV_COLUMNS);
        setFeedback({
          type: "info",
          message: `Exported ${filteredRecords.length} inventory stock records to CSV.`,
        });
      }}
      onRefresh={resetRecordsToInitial}
      summaryCards={summaryCards}
      tabs={[
        { id: "all", label: "All Stock", count: counts.total },
        { id: "in-stock", label: "In Stock", count: counts.inStock },
        { id: "out-of-stock", label: "Out of Stock", count: counts.outOfStock },
        {
          id: "negative-stock",
          label: "Negative Stock",
          count: counts.negativeStock,
        },
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search item code, item name, category, brand or facility"
      filterConfigs={initialFilterConfigs}
      filterValues={filters}
      onFilterChange={setFilterValue}
      hasActiveFilters={hasActiveFilters}
      onResetFilters={resetFilters}
      columns={columns}
      data={filteredRecords}
      getRowId={(r) => r.id}
      stickyColumnId="itemCode"
      pageSize={8}
      emptyLabel="No stock records match your current search or filter criteria."
      rowActions={(record) => [
        {
          id: "view-item",
          label: "View Item",
          onSelect: () => setDialogState({ mode: "view-item", record }),
        },
        {
          id: "view-stock-details",
          label: "View Stock Details",
          onSelect: () => setDialogState({ mode: "stock-details", record }),
        },
        {
          id: "view-movements",
          label: "View Stock Movements",
          onSelect: () => setDialogState({ mode: "movements", record }),
        },
      ]}
      bulkActions={[
        {
          id: "bulk-export-stock",
          label: "Export selected",
          onSelect: (selected) => {
            downloadCsv(
              "inventory-status-selected.csv",
              selected,
              CSV_COLUMNS,
            );
            setFeedback({
              type: "info",
              message: `Exported ${selected.length} selected stock records to CSV.`,
            });
          },
        },
      ]}
      feedback={feedback}
      onDismissFeedback={() => setFeedback(null)}
    >
      <MasterRecordDialog
        open={dialogState !== null}
        onOpenChange={(open) => {
          if (!open) setDialogState(null);
        }}
        title={
          dialogState?.mode === "adjust"
            ? "Stock Adjustment"
            : dialogState?.mode === "movements"
              ? `Stock Movements · ${activeRecord?.itemCode ?? ""}`
              : dialogState?.mode === "stock-details"
                ? `Stock Details · ${activeRecord?.itemCode ?? ""}`
                : activeRecord?.itemName ?? "Item Overview"
        }
        subtitle={
          dialogState?.mode === "adjust"
            ? "Update physical total or reserved quantities; available stock recalculates automatically."
            : `${activeRecord?.itemCode ?? ""} · ${activeRecord?.facility ?? ""}`
        }
        headerBadge={
          dialogState?.mode !== "adjust" && activeRecord ? (
            <Badge
              variant={
                STOCK_STATUS_BADGE[
                  deriveStockStatus(activeRecord.availableQuantity)
                ]
              }
              size="xs"
              dot
            >
              {deriveStockStatus(activeRecord.availableQuantity)}
            </Badge>
          ) : undefined
        }
        footer={
          dialogState?.mode === "adjust" ? (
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
                form="inventory-adjust-form"
                variant="primary"
                size="xs"
                label="Apply adjustment"
              />
            </>
          ) : activeRecord ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="xs"
                label="Adjust stock"
                onClick={() => openAdjustDialog(activeRecord)}
              />
              <Button
                type="button"
                variant="primary"
                size="xs"
                label="Close"
                onClick={() => setDialogState(null)}
              />
            </>
          ) : undefined
        }
      >
        {dialogState?.mode === "view-item" && activeRecord && (
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] text-[#7A8799]">Item Code</dt>
              <dd className="mt-1 font-mono text-[13px] font-semibold text-[#273142]">
                {activeRecord.itemCode}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#7A8799]">Item Name</dt>
              <dd className="mt-1 text-[13px] font-medium text-[#273142]">
                {activeRecord.itemName}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#7A8799]">Category</dt>
              <dd className="mt-1 text-[13px] text-[#273142]">
                {activeRecord.category}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#7A8799]">Brand</dt>
              <dd className="mt-1 text-[13px] text-[#273142]">
                {activeRecord.brand}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#7A8799]">Base Stock Unit</dt>
              <dd className="mt-1 text-[13px] text-[#273142]">
                {activeRecord.stockUnit}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#7A8799]">Unit Valuation Cost</dt>
              <dd className="mt-1 text-[13px] tabular-nums text-[#273142]">
                {formatINR(activeRecord.unitCost)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#7A8799]">Facility</dt>
              <dd className="mt-1 text-[13px] text-[#273142]">
                {activeRecord.facility}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#7A8799]">Reorder Threshold</dt>
              <dd className="mt-1 text-[13px] tabular-nums text-[#475569]">
                {activeRecord.reorderLevel} {activeRecord.stockUnit}
              </dd>
            </div>
          </dl>
        )}

        {dialogState?.mode === "stock-details" && activeRecord && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                <p className="text-[10px] text-[#7A8799]">Total Quantity</p>
                <p className="mt-1 text-[16px] font-semibold tabular-nums text-[#273142]">
                  {activeRecord.totalQuantity}
                </p>
              </div>
              <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                <p className="text-[10px] text-[#7A8799]">Reserved</p>
                <p className="mt-1 text-[16px] font-semibold tabular-nums text-[#475569]">
                  {activeRecord.reservedQuantity}
                </p>
              </div>
              <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                <p className="text-[10px] text-[#7A8799]">Available</p>
                <p
                  className={`mt-1 text-[16px] font-semibold tabular-nums ${
                    activeRecord.availableQuantity < 0
                      ? "text-[#DC2626]"
                      : activeRecord.availableQuantity === 0
                        ? "text-[#A16207]"
                        : "text-[#18794E]"
                  }`}
                >
                  {activeRecord.availableQuantity}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] text-[#7A8799]">Facility</dt>
                <dd className="mt-1 text-[13px] font-medium text-[#273142]">
                  {activeRecord.facility}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Stock Value</dt>
                <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">
                  {formatINR(activeRecord.stockValue)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Reorder Level</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#475569]">
                  {activeRecord.reorderLevel} {activeRecord.stockUnit}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Last Updated</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#475569]">
                  {activeRecord.lastUpdated}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {dialogState?.mode === "movements" && activeRecord && (
          <div className="space-y-3">
            <p className="text-[12px] text-[#64748B]">
              Recent inventory movements for{" "}
              <span className="font-semibold text-[#273142]">
                {activeRecord.itemName}
              </span>{" "}
              at{" "}
              <span className="font-medium text-[#273142]">
                {activeRecord.facility}
              </span>
              .
            </p>
            <div className="overflow-x-auto rounded-lg border border-[#E8EDF3]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E9EDF2] bg-[#FAFBFC] text-[10px] font-semibold uppercase text-[#7A8799]">
                    <th className="px-3 py-2">Date</th>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Reference</th>
                    <th className="px-3 py-2 text-right">Qty Change</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRecord.recentMovements.map((movement) => (
                    <tr
                      key={movement.id}
                      className="border-b border-[#EEF1F5] last:border-0"
                    >
                      <td className="px-3 py-2.5 text-[11px] tabular-nums text-[#475569]">
                        {movement.date}
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge
                          variant={
                            movement.type === "Receipt"
                              ? "success"
                              : movement.type === "Adjustment"
                                ? "warning"
                                : "info"
                          }
                          size="xs"
                        >
                          {movement.type}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[#273142]">
                        {movement.reference}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right text-[12px] font-semibold tabular-nums ${
                          movement.quantityChange >= 0
                            ? "text-[#18794E]"
                            : "text-[#DC2626]"
                        }`}
                      >
                        {movement.quantityChange >= 0
                          ? `+${movement.quantityChange}`
                          : movement.quantityChange}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {dialogState?.mode === "adjust" && (
          <form
            id="inventory-adjust-form"
            onSubmit={handleSaveAdjustment}
            className="space-y-3"
          >
            {adjustError && (
              <p
                role="alert"
                className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[11px] text-[#DC2626]"
              >
                {adjustError}
              </p>
            )}
            <div>
              <label
                htmlFor="adjust-record-select"
                className="mb-1.5 block text-[14px] font-medium text-[#334155]"
              >
                Item & Facility
              </label>
              <select
                id="adjust-record-select"
                value={selectedAdjustId}
                onChange={(event) => handleSelectAdjustRecord(event.target.value)}
                className="h-8 w-full rounded-[6px] border border-[#E1E5EB] bg-white px-2.5 text-[12px] text-[#273142] outline-none focus:border-[#0B57D0]"
              >
                {records.map((record) => (
                  <option key={record.id} value={record.id}>
                    {record.itemCode} — {record.itemName} ({record.facility})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="Total Physical Quantity"
                size="sm"
                type="number"
                step="1"
                value={adjustTotalQty}
                onChange={(event) => setAdjustTotalQty(event.target.value)}
              />
              <Input
                label="Reserved Quantity"
                size="sm"
                type="number"
                min="0"
                step="1"
                value={adjustReservedQty}
                onChange={(event) => setAdjustReservedQty(event.target.value)}
              />
            </div>
            <div className="rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] px-3 py-2 text-[11px] text-[#475569]">
              Calculated Available Quantity:{" "}
              <span className="font-semibold text-[#273142]">
                {Number.isNaN(Number(adjustTotalQty)) ||
                Number.isNaN(Number(adjustReservedQty))
                  ? "—"
                  : Number(adjustTotalQty) - Number(adjustReservedQty)}
              </span>
            </div>
          </form>
        )}
      </MasterRecordDialog>
    </MasterListLayout>
  );
}
