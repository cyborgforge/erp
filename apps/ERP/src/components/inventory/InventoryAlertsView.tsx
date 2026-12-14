"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BellRing,
  Clock3,
  PackageX,
  Skull,
} from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { MasterListLayout } from "@/components/master/MasterListLayout";
import { MasterRecordDialog } from "@/components/master/MasterRecordDialog";
import { INVENTORY_ALERT_CONFIG } from "@/config/inventory-alerts";
import {
  evaluateBatchAlerts,
  initialInventoryAlerts,
} from "@/data/inventory-alerts";
import { useMasterListState } from "@/hooks/useMasterListState";
import { downloadCsv, type CsvColumn } from "@/lib/export-csv";
import { formatDisplayDate } from "@/lib/formatters";
import type {
  InventoryAlertRecord,
  InventoryAlertStatus,
  InventoryAlertTabId,
  InventoryAlertType,
  MasterFilterConfig,
  MasterSummaryCardItem,
} from "@/types/master";

type AlertFilterKey = "facility" | "category" | "brand";

type DialogState =
  | { mode: "view-batch"; record: InventoryAlertRecord }
  | { mode: "view-item"; record: InventoryAlertRecord }
  | { mode: "stock-details"; record: InventoryAlertRecord }
  | null;

const ALERT_TYPE_BADGE: Record<InventoryAlertType, BadgeVariant> = {
  "Low Stock": "warning",
  "Near Expiry": "warning",
  Expired: "danger",
  "Out of Stock": "danger",
};

const ALERT_STATUS_BADGE: Record<InventoryAlertStatus, BadgeVariant> = {
  Active: "warning",
  Resolved: "success",
};

const CSV_COLUMNS: CsvColumn<InventoryAlertRecord>[] = [
  { header: "Item Code", value: (r) => r.itemCode },
  { header: "Item Name", value: (r) => r.itemName },
  { header: "Facility", value: (r) => r.facility },
  { header: "Batch Number", value: (r) => r.batchNumber },
  { header: "Expiry Date", value: (r) => r.expiryDate },
  {
    header: "Days to Expiry",
    value: (r) => evaluateBatchAlerts(r).daysToExpiry,
  },
  { header: "Available Quantity", value: (r) => r.availableQuantity },
  { header: "Minimum Stock", value: (r) => r.minimumStock },
  { header: "Stock Unit", value: (r) => r.stockUnit },
  {
    header: "Alert Type",
    value: (r) => evaluateBatchAlerts(r).matchingTypes.join(" / "),
  },
  { header: "Alert Status", value: (r) => r.alertStatus },
];

function matchAlertTab(
  record: InventoryAlertRecord,
  tabId: InventoryAlertTabId,
): boolean {
  const evaluated = evaluateBatchAlerts(record);
  switch (tabId) {
    case "low-stock":
      return evaluated.isLowStock;
    case "near-expiry":
      return evaluated.isNearExpiry;
    case "expired":
      return evaluated.isExpired;
    case "out-of-stock":
      return evaluated.isOutOfStock;
    case "all":
    default:
      return evaluated.matchingTypes.length > 0;
  }
}

function formatDaysToExpiry(days: number): string {
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Expires today";
  return `${days} days`;
}

export function InventoryAlertsView() {
  const [dialogState, setDialogState] = useState<DialogState>(null);

  const filterConfigs = useMemo<
    MasterFilterConfig<InventoryAlertRecord, AlertFilterKey>[]
  >(() => {
    const facilities = [
      ...new Set(initialInventoryAlerts.map((r) => r.facility)),
    ].sort();
    const categories = [
      ...new Set(initialInventoryAlerts.map((r) => r.category)),
    ].sort();
    const brands = [
      ...new Set(initialInventoryAlerts.map((r) => r.brand)),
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
    () => (r: InventoryAlertRecord) => [
      r.itemCode,
      r.itemName,
      r.facility,
      r.batchNumber,
      r.category,
      r.brand,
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
    InventoryAlertRecord,
    AlertFilterKey,
    InventoryAlertTabId
  >({
    initialData: initialInventoryAlerts,
    filterConfigs,
    getSearchText,
    defaultTab: "all",
    matchTab: matchAlertTab,
  });

  const counts = useMemo(() => {
    let totalAlerts = 0;
    let lowStock = 0;
    let nearExpiry = 0;
    let expired = 0;
    let outOfStock = 0;

    for (const record of records) {
      const evaluated = evaluateBatchAlerts(record);
      if (evaluated.matchingTypes.length > 0) totalAlerts += 1;
      if (evaluated.isLowStock) lowStock += 1;
      if (evaluated.isNearExpiry) nearExpiry += 1;
      if (evaluated.isExpired) expired += 1;
      if (evaluated.isOutOfStock) outOfStock += 1;
    }

    return {
      totalAlerts,
      lowStock,
      nearExpiry,
      expired,
      outOfStock,
    };
  }, [records]);

  const summaryCards: MasterSummaryCardItem[] = [
    {
      id: "total-alerts",
      label: "Total Alerts",
      value: counts.totalAlerts,
      description: "Batches matching any alert condition",
      icon: <BellRing size={14} />,
      iconClassName: "bg-[#EEF4FF] text-[#0B57D0]",
    },
    {
      id: "low-stock-alerts",
      label: "Low Stock",
      value: counts.lowStock,
      description: "At or below minimum stock",
      icon: <AlertTriangle size={14} />,
      iconClassName: "bg-[#FFF5E5] text-[#A16207]",
    },
    {
      id: "near-expiry-alerts",
      label: "Near Expiry",
      value: counts.nearExpiry,
      description: `Within ${INVENTORY_ALERT_CONFIG.nearExpiryWarningDays}-day warning window`,
      icon: <Clock3 size={14} />,
      iconClassName: "bg-[#FFF5E5] text-[#A16207]",
    },
    {
      id: "expired-alerts",
      label: "Expired",
      value: counts.expired,
      description: "Expiry earlier than current date",
      icon: <Skull size={14} />,
      iconClassName: "bg-[#FFF0F0] text-[#DC2626]",
    },
    {
      id: "out-of-stock-alerts",
      label: "Out of Stock",
      value: counts.outOfStock,
      description: "Available quantity equals 0",
      icon: <PackageX size={14} />,
      iconClassName: "bg-[#FFF0F0] text-[#DC2626]",
    },
  ];

  const toggleAlertStatus = (record: InventoryAlertRecord) => {
    const nextStatus: InventoryAlertStatus =
      record.alertStatus === "Active" ? "Resolved" : "Active";
    upsertRecord(
      { ...record, alertStatus: nextStatus },
      "edit",
      `Alert for ${record.batchNumber} (${record.itemCode})`,
    );
    setFeedback({
      type: "success",
      message: `Batch ${record.batchNumber} alert marked as ${nextStatus}.`,
    });
  };

  const columns: DataTableColumn<InventoryAlertRecord>[] = [
    {
      id: "itemCode",
      header: "Item Code",
      width: "110px",
      hideable: false,
      sortValue: (r) => r.itemCode,
      cell: (r) => (
        <button
          type="button"
          onClick={() => setDialogState({ mode: "view-batch", record: r })}
          className="whitespace-nowrap font-mono text-[12px] font-semibold text-[#0B57D0] hover:underline"
        >
          {r.itemCode}
        </button>
      ),
    },
    {
      id: "itemName",
      header: "Item Name",
      width: "205px",
      hideable: false,
      sortValue: (r) => r.itemName,
      cell: (r) => (
        <div className="min-w-0">
          <p className="truncate text-[12px] font-medium text-[#273142]">
            {r.itemName}
          </p>
          <p className="mt-0.5 text-[10px] text-[#8993A4]">
            {r.category} · {r.brand}
          </p>
        </div>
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
      id: "batchNumber",
      header: "Batch Number",
      sortValue: (r) => r.batchNumber,
      cell: (r) => (
        <span className="whitespace-nowrap font-mono text-[11px] font-medium text-[#273142]">
          {r.batchNumber}
        </span>
      ),
    },
    {
      id: "expiryDate",
      header: "Expiry Date",
      sortValue: (r) => r.expiryDate,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {formatDisplayDate(r.expiryDate)}
        </span>
      ),
    },
    {
      id: "daysToExpiry",
      header: "Days to Expiry",
      align: "right",
      sortValue: (r) => evaluateBatchAlerts(r).daysToExpiry,
      cell: (r) => {
        const { daysToExpiry, isExpired, isNearExpiry } =
          evaluateBatchAlerts(r);
        return (
          <span
            className={`whitespace-nowrap text-[12px] font-medium tabular-nums ${
              isExpired
                ? "text-[#DC2626]"
                : isNearExpiry
                  ? "text-[#A16207]"
                  : "text-[#475569]"
            }`}
          >
            {formatDaysToExpiry(daysToExpiry)}
          </span>
        );
      },
    },
    {
      id: "availableQuantity",
      header: "Available Quantity",
      align: "right",
      sortValue: (r) => r.availableQuantity,
      cell: (r) => (
        <span
          className={`whitespace-nowrap text-[12px] font-semibold tabular-nums ${
            r.availableQuantity === 0
              ? "text-[#DC2626]"
              : r.availableQuantity <= r.minimumStock
                ? "text-[#A16207]"
                : "text-[#273142]"
          }`}
        >
          {r.availableQuantity}
        </span>
      ),
    },
    {
      id: "minimumStock",
      header: "Minimum Stock",
      align: "right",
      sortValue: (r) => r.minimumStock,
      cell: (r) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {r.minimumStock}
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
      id: "alertType",
      header: "Alert Type",
      sortValue: (r) => evaluateBatchAlerts(r).primaryAlertType ?? "",
      cell: (r) => {
        const { primaryAlertType, matchingTypes } = evaluateBatchAlerts(r);
        if (!primaryAlertType) return <span className="text-[11px]">—</span>;
        const extraCount = matchingTypes.length - 1;
        return (
          <div className="inline-flex items-center gap-1">
            <Badge variant={ALERT_TYPE_BADGE[primaryAlertType]} size="xs" dot>
              {primaryAlertType}
            </Badge>
            {extraCount > 0 && (
              <span
                title={matchingTypes.join(", ")}
                className="rounded-full bg-[#F1F3F6] px-1.5 py-0.5 text-[10px] font-medium text-[#475569]"
              >
                +{extraCount}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "alertStatus",
      header: "Alert Status",
      sortValue: (r) => r.alertStatus,
      cell: (r) => (
        <Badge
          variant={ALERT_STATUS_BADGE[r.alertStatus]}
          size="xs"
          dot
        >
          {r.alertStatus}
        </Badge>
      ),
    },
  ];

  const activeRecord =
    dialogState?.record
      ? records.find((r) => r.id === dialogState.record.id) ??
        dialogState.record
      : null;

  const activeEvaluation = activeRecord
    ? evaluateBatchAlerts(activeRecord)
    : null;

  return (
    <MasterListLayout<
      InventoryAlertRecord,
      AlertFilterKey,
      InventoryAlertTabId
    >
      title="Inventory Expiry & Low Stock"
      onExportCsv={() => {
        downloadCsv("inventory-alerts.csv", filteredRecords, CSV_COLUMNS);
        setFeedback({
          type: "info",
          message: `Exported ${filteredRecords.length} inventory alert records to CSV.`,
        });
      }}
      onRefresh={resetRecordsToInitial}
      summaryCards={summaryCards}
      tabs={[
        { id: "all", label: "All Alerts", count: counts.totalAlerts },
        { id: "low-stock", label: "Low Stock", count: counts.lowStock },
        { id: "near-expiry", label: "Near Expiry", count: counts.nearExpiry },
        { id: "expired", label: "Expired", count: counts.expired },
        {
          id: "out-of-stock",
          label: "Out of Stock",
          count: counts.outOfStock,
        },
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search item code, item name, facility, batch number, category or brand"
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
      emptyLabel="No inventory expiry or low-stock alerts match your current filters."
      rowActions={(record) => [
        {
          id: "view-batch",
          label: "View Batch",
          onSelect: () => setDialogState({ mode: "view-batch", record }),
        },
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
          id: "toggle-alert-status",
          label:
            record.alertStatus === "Active"
              ? "Resolve Alert"
              : "Reopen Alert",
          onSelect: () => toggleAlertStatus(record),
        },
      ]}
      bulkActions={[
        {
          id: "resolve-selected",
          label: "Resolve selected",
          onSelect: (selected) => {
            const selectedIds = new Set(selected.map((row) => row.id));
            selected.forEach((row) => {
              if (selectedIds.has(row.id) && row.alertStatus !== "Resolved") {
                upsertRecord({ ...row, alertStatus: "Resolved" }, "edit", row.batchNumber);
              }
            });
            setFeedback({
              type: "success",
              message: `Marked ${selected.length} batch alerts as Resolved.`,
            });
          },
        },
        {
          id: "reopen-selected",
          label: "Reopen selected",
          onSelect: (selected) => {
            selected.forEach((row) => {
              if (row.alertStatus !== "Active") {
                upsertRecord({ ...row, alertStatus: "Active" }, "edit", row.batchNumber);
              }
            });
            setFeedback({
              type: "info",
              message: `Reopened ${selected.length} batch alerts as Active.`,
            });
          },
        },
        {
          id: "export-selected",
          label: "Export selected",
          onSelect: (selected) => {
            downloadCsv("inventory-alerts-selected.csv", selected, CSV_COLUMNS);
            setFeedback({
              type: "info",
              message: `Exported ${selected.length} selected alert records to CSV.`,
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
          dialogState?.mode === "view-item"
            ? activeRecord?.itemName ?? "Item Details"
            : dialogState?.mode === "stock-details"
              ? `Stock Thresholds · ${activeRecord?.batchNumber ?? ""}`
              : `Batch ${activeRecord?.batchNumber ?? ""}`
        }
        subtitle={`${activeRecord?.itemCode ?? ""} · ${activeRecord?.facility ?? ""}`}
        headerBadge={
          activeRecord ? (
            <Badge
              variant={ALERT_STATUS_BADGE[activeRecord.alertStatus]}
              size="xs"
              dot
            >
              {activeRecord.alertStatus}
            </Badge>
          ) : undefined
        }
        footer={
          activeRecord ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="xs"
                label={
                  activeRecord.alertStatus === "Active"
                    ? "Resolve Alert"
                    : "Reopen Alert"
                }
                onClick={() => toggleAlertStatus(activeRecord)}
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
        {dialogState?.mode === "view-batch" && activeRecord && activeEvaluation && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] text-[#7A8799]">Batch Number</dt>
                <dd className="mt-1 font-mono text-[13px] font-semibold text-[#273142]">
                  {activeRecord.batchNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Item</dt>
                <dd className="mt-1 text-[13px] font-medium text-[#273142]">
                  {activeRecord.itemCode} — {activeRecord.itemName}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Facility</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeRecord.facility}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Expiry Date</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {formatDisplayDate(activeRecord.expiryDate)} (
                  {formatDaysToExpiry(activeEvaluation.daysToExpiry)})
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">
                  Available Quantity
                </dt>
                <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">
                  {activeRecord.availableQuantity} {activeRecord.stockUnit}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Minimum Stock</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#475569]">
                  {activeRecord.minimumStock} {activeRecord.stockUnit}
                </dd>
              </div>
            </dl>

            <div className="rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-[#475569]">
                Triggered Alert Conditions (Warning Window:{" "}
                {INVENTORY_ALERT_CONFIG.nearExpiryWarningDays} days)
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeEvaluation.matchingTypes.map((alertType) => (
                  <Badge
                    key={alertType}
                    variant={ALERT_TYPE_BADGE[alertType]}
                    size="xs"
                    dot
                  >
                    {alertType}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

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
              <dt className="text-[11px] text-[#7A8799]">Stock Unit</dt>
              <dd className="mt-1 text-[13px] text-[#273142]">
                {activeRecord.stockUnit}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#7A8799]">Facility</dt>
              <dd className="mt-1 text-[13px] text-[#273142]">
                {activeRecord.facility}
              </dd>
            </div>
          </dl>
        )}

        {dialogState?.mode === "stock-details" &&
          activeRecord &&
          activeEvaluation && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                  <p className="text-[10px] text-[#7A8799]">Available Qty</p>
                  <p className="mt-1 text-[16px] font-semibold tabular-nums text-[#273142]">
                    {activeRecord.availableQuantity}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                  <p className="text-[10px] text-[#7A8799]">Minimum Stock</p>
                  <p className="mt-1 text-[16px] font-semibold tabular-nums text-[#475569]">
                    {activeRecord.minimumStock}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                  <p className="text-[10px] text-[#7A8799]">Shortfall</p>
                  <p className="mt-1 text-[16px] font-semibold tabular-nums text-[#DC2626]">
                    {Math.max(
                      0,
                      activeRecord.minimumStock -
                        activeRecord.availableQuantity,
                    )}
                  </p>
                </div>
              </div>
              <p className="text-[12px] text-[#64748B]">
                Batch <span className="font-mono font-medium text-[#273142]">{activeRecord.batchNumber}</span>{" "}
                expires on{" "}
                <span className="font-medium text-[#273142]">
                  {formatDisplayDate(activeRecord.expiryDate)}
                </span>{" "}
                ({formatDaysToExpiry(activeEvaluation.daysToExpiry)}).
              </p>
            </div>
          )}
      </MasterRecordDialog>
    </MasterListLayout>
  );
}
