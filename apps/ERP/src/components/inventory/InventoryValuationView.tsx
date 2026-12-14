"use client";

import { useMemo, useState } from "react";
import { Boxes, CheckCircle2, CircleSlash, IndianRupee } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { MasterListLayout } from "@/components/master/MasterListLayout";
import { MasterRecordDialog } from "@/components/master/MasterRecordDialog";
import { initialInventoryValuation } from "@/data/inventory-valuation";
import { useMasterListState } from "@/hooks/useMasterListState";
import { downloadCsv, type CsvColumn } from "@/lib/export-csv";
import {
  formatDisplayDate,
  formatINR,
  formatINRPrecise,
} from "@/lib/formatters";
import type {
  InventoryValuationRecord,
  MasterFilterConfig,
  MasterSummaryCardItem,
  ValuationMethod,
  ValuationTabId,
} from "@/types/master";

type ValuationFilterKey = "facility" | "category" | "valuationMethod";

type DialogState =
  | { mode: "view-item"; record: InventoryValuationRecord }
  | { mode: "stock-details"; record: InventoryValuationRecord }
  | { mode: "movements"; record: InventoryValuationRecord }
  | null;

const VALUATION_METHODS: ValuationMethod[] = ["FIFO", "Weighted Average"];

const METHOD_BADGE: Record<ValuationMethod, BadgeVariant> = {
  FIFO: "info",
  "Weighted Average": "neutral",
};

const CSV_COLUMNS: CsvColumn<InventoryValuationRecord>[] = [
  { header: "Item Code", value: (r) => r.itemCode },
  { header: "Item Name", value: (r) => r.itemName },
  { header: "Category", value: (r) => r.category },
  { header: "Facility", value: (r) => r.facility },
  { header: "Stock Quantity", value: (r) => r.stockQuantity },
  { header: "Stock Unit", value: (r) => r.stockUnit },
  { header: "Average Cost", value: (r) => r.averageCost.toFixed(2) },
  { header: "Valuation Rate", value: (r) => r.valuationRate.toFixed(2) },
  { header: "Stock Value", value: (r) => r.stockValue.toFixed(2) },
  { header: "Valuation Method", value: (r) => r.valuationMethod },
  { header: "Last Movement Date", value: (r) => r.lastMovementDate },
];

function matchValuationTab(
  record: InventoryValuationRecord,
  tabId: ValuationTabId,
): boolean {
  if (tabId === "positive") return record.stockValue > 0;
  if (tabId === "zero") return record.stockValue === 0;
  return true;
}

export function InventoryValuationView() {
  const [dialogState, setDialogState] = useState<DialogState>(null);

  const filterConfigs = useMemo<
    MasterFilterConfig<InventoryValuationRecord, ValuationFilterKey>[]
  >(() => {
    const facilities = [
      ...new Set(initialInventoryValuation.map((r) => r.facility)),
    ].sort();
    const categories = [
      ...new Set(initialInventoryValuation.map((r) => r.category)),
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
        id: "valuationMethod",
        label: "Valuation Method",
        allLabel: "All methods",
        options: VALUATION_METHODS.map((m) => ({ value: m, label: m })),
        getValue: (r) => r.valuationMethod,
      },
    ];
  }, []);

  const getSearchText = useMemo(
    () => (r: InventoryValuationRecord) => [
      r.itemCode,
      r.itemName,
      r.category,
      r.facility,
      r.valuationMethod,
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
    resetRecordsToInitial,
  } = useMasterListState<
    InventoryValuationRecord,
    ValuationFilterKey,
    ValuationTabId
  >({
    initialData: initialInventoryValuation,
    filterConfigs,
    getSearchText,
    defaultTab: "all",
    matchTab: matchValuationTab,
  });

  const counts = useMemo(() => {
    const positive = records.filter((r) => r.stockValue > 0);
    const zero = records.filter((r) => r.stockValue === 0);
    const totalStockValuation = records.reduce(
      (sum, r) => sum + r.stockValue,
      0,
    );

    return {
      total: records.length,
      positiveCount: positive.length,
      zeroCount: zero.length,
      totalStockValuation,
    };
  }, [records]);

  const summaryCards: MasterSummaryCardItem[] = [
    {
      id: "total-inventory-items",
      label: "Total Inventory Items",
      value: counts.total,
      description: "Valued SKU-facility records",
      icon: <Boxes size={14} />,
      iconClassName: "bg-[#EEF4FF] text-[#0B57D0]",
    },
    {
      id: "positive-value-items",
      label: "Positive Value Items",
      value: counts.positiveCount,
      description: "Stock value greater than ₹0",
      icon: <CheckCircle2 size={14} />,
      iconClassName: "bg-[#EDF8F1] text-[#18794E]",
    },
    {
      id: "zero-value-items",
      label: "Zero Value Items",
      value: counts.zeroCount,
      description: "Zero stock or zero valuation rate",
      icon: <CircleSlash size={14} />,
      iconClassName: "bg-[#F1F3F6] text-[#64748B]",
    },
    {
      id: "total-stock-valuation",
      label: "Total Stock Valuation",
      value: formatINR(counts.totalStockValuation),
      description: "Sum of Stock Qty × Valuation Rate",
      icon: <IndianRupee size={14} />,
      iconClassName: "bg-[#FFF5E5] text-[#A16207]",
    },
  ];

  const columns: DataTableColumn<InventoryValuationRecord>[] = [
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
        <span className="text-[12px] font-medium text-[#273142]">
          {r.itemName}
        </span>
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
      id: "stockQuantity",
      header: "Stock Quantity",
      align: "right",
      sortValue: (r) => r.stockQuantity,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {r.stockQuantity}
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
      id: "averageCost",
      header: "Average Cost",
      align: "right",
      sortValue: (r) => r.averageCost,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {formatINRPrecise(r.averageCost)}
        </span>
      ),
    },
    {
      id: "valuationRate",
      header: "Valuation Rate",
      align: "right",
      sortValue: (r) => r.valuationRate,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {formatINRPrecise(r.valuationRate)}
        </span>
      ),
    },
    {
      id: "stockValue",
      header: "Stock Value",
      align: "right",
      sortValue: (r) => r.stockValue,
      cell: (r) => (
        <div className="inline-flex items-center justify-end gap-1.5 whitespace-nowrap">
          <span className="text-[12px] font-semibold tabular-nums text-[#273142]">
            {formatINRPrecise(r.stockValue)}
          </span>
          <Badge
            variant={r.stockValue > 0 ? "success" : "neutral"}
            size="xs"
          >
            {r.stockValue > 0 ? "Positive" : "Zero"}
          </Badge>
        </div>
      ),
    },
    {
      id: "valuationMethod",
      header: "Valuation Method",
      sortValue: (r) => r.valuationMethod,
      cell: (r) => (
        <Badge variant={METHOD_BADGE[r.valuationMethod]} size="xs">
          {r.valuationMethod}
        </Badge>
      ),
    },
    {
      id: "lastMovementDate",
      header: "Last Movement Date",
      sortValue: (r) => r.lastMovementDate,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {formatDisplayDate(r.lastMovementDate)}
        </span>
      ),
    },
  ];

  const activeRecord = dialogState?.record ?? null;

  return (
    <MasterListLayout<
      InventoryValuationRecord,
      ValuationFilterKey,
      ValuationTabId
    >
      title="Inventory Valuation"
      onExportCsv={() => {
        downloadCsv("inventory-valuation.csv", filteredRecords, CSV_COLUMNS);
        setFeedback({
          type: "info",
          message: `Exported ${filteredRecords.length} valuation records to CSV.`,
        });
      }}
      onRefresh={resetRecordsToInitial}
      summaryCards={summaryCards}
      tabs={[
        { id: "all", label: "All Items", count: counts.total },
        { id: "positive", label: "Positive Value", count: counts.positiveCount },
        { id: "zero", label: "Zero Value", count: counts.zeroCount },
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search item code, item name, category, facility or valuation method"
      filterConfigs={filterConfigs}
      filterValues={filters}
      onFilterChange={setFilterValue}
      hasActiveFilters={hasActiveFilters}
      onResetFilters={resetFilters}
      columns={columns}
      data={filteredRecords}
      getRowId={(r) => r.id}
      stickyColumnId="itemCode"
      pageSize={8}
      emptyLabel="No inventory valuation records match your current search or filters."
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
          id: "export-selected",
          label: "Export selected",
          onSelect: (selected) => {
            downloadCsv(
              "inventory-valuation-selected.csv",
              selected,
              CSV_COLUMNS,
            );
            setFeedback({
              type: "info",
              message: `Exported ${selected.length} selected valuation records to CSV.`,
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
          dialogState?.mode === "movements"
            ? `Stock Movements · ${activeRecord?.itemCode ?? ""}`
            : dialogState?.mode === "stock-details"
              ? `Valuation Details · ${activeRecord?.itemCode ?? ""}`
              : activeRecord?.itemName ?? "Item Overview"
        }
        subtitle={`${activeRecord?.itemCode ?? ""} · ${activeRecord?.facility ?? ""}`}
        headerBadge={
          activeRecord ? (
            <Badge
              variant={activeRecord.stockValue > 0 ? "success" : "neutral"}
              size="xs"
            >
              {activeRecord.stockValue > 0 ? "Positive Value" : "Zero Value"}
            </Badge>
          ) : undefined
        }
        footer={
          <Button
            type="button"
            variant="primary"
            size="xs"
            label="Close"
            onClick={() => setDialogState(null)}
          />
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
              <dt className="text-[11px] text-[#7A8799]">Facility</dt>
              <dd className="mt-1 text-[13px] text-[#273142]">
                {activeRecord.facility}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#7A8799]">Base Unit</dt>
              <dd className="mt-1 text-[13px] text-[#273142]">
                {activeRecord.stockUnit}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#7A8799]">Valuation Method</dt>
              <dd className="mt-1">
                <Badge
                  variant={METHOD_BADGE[activeRecord.valuationMethod]}
                  size="xs"
                >
                  {activeRecord.valuationMethod}
                </Badge>
              </dd>
            </div>
          </dl>
        )}

        {dialogState?.mode === "stock-details" && activeRecord && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                <p className="text-[10px] text-[#7A8799]">Stock Quantity</p>
                <p className="mt-1 text-[15px] font-semibold tabular-nums text-[#273142]">
                  {activeRecord.stockQuantity} {activeRecord.stockUnit}
                </p>
              </div>
              <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                <p className="text-[10px] text-[#7A8799]">Valuation Rate</p>
                <p className="mt-1 text-[15px] font-semibold tabular-nums text-[#475569]">
                  {formatINRPrecise(activeRecord.valuationRate)}
                </p>
              </div>
              <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                <p className="text-[10px] text-[#7A8799]">Stock Value</p>
                <p className="mt-1 text-[15px] font-semibold tabular-nums text-[#0B57D0]">
                  {formatINRPrecise(activeRecord.stockValue)}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] text-[#7A8799]">Average Cost</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#273142]">
                  {formatINRPrecise(activeRecord.averageCost)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Valuation Method</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeRecord.valuationMethod}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Last Movement</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#475569]">
                  {formatDisplayDate(activeRecord.lastMovementDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Formula Applied</dt>
                <dd className="mt-1 text-[12px] text-[#64748B]">
                  {activeRecord.stockQuantity} ×{" "}
                  {formatINRPrecise(activeRecord.valuationRate)} ={" "}
                  {formatINRPrecise(activeRecord.stockValue)}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {dialogState?.mode === "movements" && activeRecord && (
          <div className="space-y-3">
            <p className="text-[12px] text-[#64748B]">
              Valuation-impacting movements for{" "}
              <span className="font-semibold text-[#273142]">
                {activeRecord.itemName}
              </span>{" "}
              ({activeRecord.valuationMethod}).
            </p>
            <div className="overflow-x-auto rounded-lg border border-[#E8EDF3]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E9EDF2] bg-[#FAFBFC] text-[10px] font-semibold uppercase text-[#7A8799]">
                    <th className="px-3 py-2">Date</th>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Reference</th>
                    <th className="px-3 py-2 text-right">Qty</th>
                    <th className="px-3 py-2 text-right">Unit Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRecord.recentMovements.map((movement) => (
                    <tr
                      key={movement.id}
                      className="border-b border-[#EEF1F5] last:border-0"
                    >
                      <td className="px-3 py-2.5 text-[11px] tabular-nums text-[#475569]">
                        {formatDisplayDate(movement.date)}
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge
                          variant={
                            movement.type === "Receipt"
                              ? "success"
                              : movement.type === "Revaluation"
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
                      <td className="px-3 py-2.5 text-right text-[12px] font-medium tabular-nums text-[#273142]">
                        {movement.quantity >= 0
                          ? `+${movement.quantity}`
                          : movement.quantity}
                      </td>
                      <td className="px-3 py-2.5 text-right text-[12px] tabular-nums text-[#475569]">
                        {formatINRPrecise(movement.unitRate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </MasterRecordDialog>
    </MasterListLayout>
  );
}
