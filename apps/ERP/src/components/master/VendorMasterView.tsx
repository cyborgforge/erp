"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, CheckCircle2, PauseCircle, Wallet } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { Input } from "@erp/ui/components/Input";
import { formatINR } from "@erp/ui/lib/format-currency";
import { MasterListLayout } from "@/components/master/MasterListLayout";
import { MasterRecordDialog } from "@/components/master/MasterRecordDialog";
import { initialVendors } from "@/data/vendors";
import { useMasterListState } from "@/hooks/useMasterListState";
import { downloadCsv, type CsvColumn } from "@/lib/export-csv";
import type {
  MasterFilterConfig,
  MasterSummaryCardItem,
  RecordStatus,
  VendorGroup,
  VendorPaymentTerms,
  VendorRecord,
} from "@/types/master";

type VendorFilterKey = "vendorGroup" | "state" | "paymentTerms";
type DialogState =
  | { mode: "view"; vendor: VendorRecord }
  | { mode: "edit"; vendor: VendorRecord }
  | { mode: "create" }
  | null;

const VENDOR_GROUP_OPTIONS: VendorGroup[] = [
  "Manufacturer",
  "Distributor",
  "Wholesaler",
  "Supplier",
  "Service Provider",
];

const PAYMENT_TERMS_OPTIONS: VendorPaymentTerms[] = [
  "Immediate",
  "Net 7 Days",
  "Net 15 Days",
  "Net 30 Days",
  "Net 45 Days",
];

const STATUS_BADGE: Record<RecordStatus, { label: string; variant: BadgeVariant }> = {
  Active: { label: "Active", variant: "success" },
  Inactive: { label: "Inactive", variant: "neutral" },
};

const GROUP_BADGE: Record<VendorGroup, BadgeVariant> = {
  Manufacturer: "info",
  Distributor: "success",
  Wholesaler: "warning",
  Supplier: "neutral",
  "Service Provider": "neutral",
};

const CSV_COLUMNS: CsvColumn<VendorRecord>[] = [
  { header: "Vendor Code", value: (v) => v.vendorCode },
  { header: "Vendor Name", value: (v) => v.vendorName },
  { header: "Vendor Group", value: (v) => v.vendorGroup },
  { header: "Contact Person", value: (v) => v.contactPerson },
  { header: "Mobile Number", value: (v) => v.mobileNumber },
  { header: "Email", value: (v) => v.email },
  { header: "City", value: (v) => v.city },
  { header: "State", value: (v) => v.state },
  { header: "GSTIN", value: (v) => v.gstin },
  { header: "Payment Terms", value: (v) => v.paymentTerms },
  { header: "Outstanding Amount", value: (v) => v.outstandingAmount.toFixed(2) },
  { header: "Status", value: (v) => v.status },
];

interface VendorFormState {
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
  outstandingAmount: string;
  status: RecordStatus;
  address: string;
}

function toFormState(vendor?: VendorRecord): VendorFormState {
  if (!vendor) {
    return {
      vendorCode: "",
      vendorName: "",
      vendorGroup: "Distributor",
      contactPerson: "",
      mobileNumber: "",
      email: "",
      city: "",
      state: "Tamil Nadu",
      gstin: "",
      paymentTerms: "Net 30 Days",
      outstandingAmount: "0",
      status: "Active",
      address: "",
    };
  }

  return {
    vendorCode: vendor.vendorCode,
    vendorName: vendor.vendorName,
    vendorGroup: vendor.vendorGroup,
    contactPerson: vendor.contactPerson,
    mobileNumber: vendor.mobileNumber,
    email: vendor.email,
    city: vendor.city,
    state: vendor.state,
    gstin: vendor.gstin,
    paymentTerms: vendor.paymentTerms,
    outstandingAmount: String(vendor.outstandingAmount),
    status: vendor.status,
    address: vendor.address,
  };
}

export function VendorMasterView() {
  const router = useRouter();
  const [dialogState, setDialogState] = useState<DialogState>(null);
  const [formState, setFormState] = useState<VendorFormState>(() =>
    toFormState(),
  );
  const [formError, setFormError] = useState<string | null>(null);

  const initialFilterConfigs = useMemo<
    MasterFilterConfig<VendorRecord, VendorFilterKey>[]
  >(() => {
    const states = [...new Set(initialVendors.map((v) => v.state))].sort();
    return [
      {
        id: "vendorGroup",
        label: "Vendor Group",
        allLabel: "All vendor groups",
        options: VENDOR_GROUP_OPTIONS.map((group) => ({
          value: group,
          label: group,
        })),
        getValue: (v) => v.vendorGroup,
      },
      {
        id: "state",
        label: "State",
        allLabel: "All states",
        options: states.map((state) => ({ value: state, label: state })),
        getValue: (v) => v.state,
      },
      {
        id: "paymentTerms",
        label: "Payment Terms",
        allLabel: "All payment terms",
        options: PAYMENT_TERMS_OPTIONS.map((term) => ({
          value: term,
          label: term,
        })),
        getValue: (v) => v.paymentTerms,
      },
    ];
  }, []);

  const getSearchText = useMemo(
    () => (v: VendorRecord) => [
      v.vendorCode,
      v.vendorName,
      v.contactPerson,
      v.mobileNumber,
      v.email,
      v.gstin,
      v.city,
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
  } = useMasterListState<VendorRecord, VendorFilterKey>({
    initialData: initialVendors,
    filterConfigs: initialFilterConfigs,
    getSearchText,
  });

  const dynamicFilterConfigs = useMemo<
    MasterFilterConfig<VendorRecord, VendorFilterKey>[]
  >(() => {
    const states = [...new Set(records.map((v) => v.state))].sort();
    return [
      {
        id: "vendorGroup",
        label: "Vendor Group",
        allLabel: "All vendor groups",
        options: VENDOR_GROUP_OPTIONS.map((group) => ({
          value: group,
          label: group,
        })),
        getValue: (v) => v.vendorGroup,
      },
      {
        id: "state",
        label: "State",
        allLabel: "All states",
        options: states.map((state) => ({ value: state, label: state })),
        getValue: (v) => v.state,
      },
      {
        id: "paymentTerms",
        label: "Payment Terms",
        allLabel: "All payment terms",
        options: PAYMENT_TERMS_OPTIONS.map((term) => ({
          value: term,
          label: term,
        })),
        getValue: (v) => v.paymentTerms,
      },
    ];
  }, [records]);

  const counts = useMemo(() => {
    const active = records.filter((v) => v.status === "Active").length;
    const inactive = records.length - active;
    const payableVendors = records.filter((v) => v.outstandingAmount > 0);
    const totalPayables = payableVendors.reduce(
      (sum, v) => sum + v.outstandingAmount,
      0,
    );

    return {
      total: records.length,
      active,
      inactive,
      payableVendorCount: payableVendors.length,
      totalPayables,
    };
  }, [records]);

  const summaryCards: MasterSummaryCardItem[] = [
    {
      id: "total-vendors",
      label: "Total Vendors",
      value: counts.total,
      description: "Approved supply & service partners",
      icon: <Building2 size={14} />,
      iconClassName: "bg-[#EEF4FF] text-[#0B57D0]",
    },
    {
      id: "active-vendors",
      label: "Active Vendors",
      value: counts.active,
      description: "Available for purchase orders & GRNs",
      icon: <CheckCircle2 size={14} />,
      iconClassName: "bg-[#EDF8F1] text-[#18794E]",
    },
    {
      id: "inactive-vendors",
      label: "Inactive Vendors",
      value: counts.inactive,
      description: "Archived or on-hold suppliers",
      icon: <PauseCircle size={14} />,
      iconClassName: "bg-[#F1F3F6] text-[#64748B]",
    },
    {
      id: "outstanding-payables",
      label: "Outstanding Payables",
      value: formatINR(counts.totalPayables),
      description: `Across ${counts.payableVendorCount} vendors with open balance`,
      icon: <Wallet size={14} />,
      iconClassName: "bg-[#FFF5E5] text-[#A16207]",
    },
  ];

  const openCreateDialog = () => {
    setFormState(toFormState());
    setFormError(null);
    setDialogState({ mode: "create" });
  };

  const openEditDialog = (vendor: VendorRecord) => {
    setFormState(toFormState(vendor));
    setFormError(null);
    setDialogState({ mode: "edit", vendor });
  };

  const openViewDialog = (vendor: VendorRecord) => {
    setFormError(null);
    setDialogState({ mode: "view", vendor });
  };

  const openVendorDetails = (vendor: VendorRecord) => {
    try {
      window.sessionStorage.setItem(`erp-master-vendor-${vendor.id}`, JSON.stringify(vendor));
    } catch {
      // The detail page falls back to the bundled vendor records.
    }
    router.push(`/master/vendors/${encodeURIComponent(vendor.id)}`);
  };

  const handleSaveForm = (event: React.FormEvent) => {
    event.preventDefault();
    const vendorCode = formState.vendorCode.trim().toUpperCase();
    const vendorName = formState.vendorName.trim();
    const contactPerson = formState.contactPerson.trim();
    const mobileNumber = formState.mobileNumber.trim();
    const city = formState.city.trim();
    const state = formState.state.trim();
    const gstin = formState.gstin.trim().toUpperCase();
    const outstandingAmount = Number(formState.outstandingAmount || "0");

    if (
      !vendorCode ||
      !vendorName ||
      !contactPerson ||
      !mobileNumber ||
      !city ||
      !state
    ) {
      setFormError(
        "Vendor code, name, contact person, mobile number, city, and state are required.",
      );
      return;
    }

    if (Number.isNaN(outstandingAmount) || outstandingAmount < 0) {
      setFormError("Outstanding amount must be a non-negative number.");
      return;
    }

    const duplicateCode = records.some(
      (existing) =>
        existing.vendorCode.toUpperCase() === vendorCode &&
        (dialogState?.mode !== "edit" || existing.id !== dialogState.vendor.id),
    );
    if (duplicateCode) {
      setFormError(`Vendor code "${vendorCode}" already exists.`);
      return;
    }

    const nextRecord: VendorRecord = {
      id:
        dialogState?.mode === "edit"
          ? dialogState.vendor.id
          : `vnd-${vendorCode.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      vendorCode,
      vendorName,
      vendorGroup: formState.vendorGroup,
      contactPerson,
      mobileNumber,
      email: formState.email.trim() || "accounts@vendor.in",
      city,
      state,
      gstin: gstin || "UNREGISTERED",
      paymentTerms: formState.paymentTerms,
      outstandingAmount,
      status: formState.status,
      address: formState.address.trim() || `${city}, ${state}`,
    };

    upsertRecord(
      nextRecord,
      dialogState?.mode === "edit" ? "edit" : "create",
      `${nextRecord.vendorCode} (${nextRecord.vendorName})`,
    );
    setDialogState(null);
  };

  const columns: DataTableColumn<VendorRecord>[] = [
    {
      id: "vendorCode",
      header: "Vendor Code",
      width: "120px",
      hideable: false,
      sortValue: (v) => v.vendorCode,
      cell: (v) => (
        <button
          type="button"
          onClick={() => openVendorDetails(v)}
          className="whitespace-nowrap font-mono text-[12px] font-semibold text-[#0B57D0] hover:underline"
        >
          {v.vendorCode}
        </button>
      ),
    },
    {
      id: "vendorName",
      header: "Vendor Name",
      width: "225px",
      hideable: false,
      sortValue: (v) => v.vendorName,
      cell: (v) => (
        <div className="min-w-0">
          <p className="truncate text-[12px] font-medium text-[#273142]">
            {v.vendorName}
          </p>
          <p className="mt-0.5 truncate text-[10px] text-[#8993A4]">
            {v.email}
          </p>
        </div>
      ),
    },
    {
      id: "vendorGroup",
      header: "Vendor Group",
      sortValue: (v) => v.vendorGroup,
      cell: (v) => (
        <Badge variant={GROUP_BADGE[v.vendorGroup]} size="xs">
          {v.vendorGroup}
        </Badge>
      ),
    },
    {
      id: "contactPerson",
      header: "Contact Person",
      sortValue: (v) => v.contactPerson,
      cell: (v) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {v.contactPerson}
        </span>
      ),
    },
    {
      id: "mobileNumber",
      header: "Mobile Number",
      sortValue: (v) => v.mobileNumber,
      cell: (v) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {v.mobileNumber}
        </span>
      ),
    },
    {
      id: "city",
      header: "City",
      sortValue: (v) => v.city,
      cell: (v) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {v.city}
        </span>
      ),
    },
    {
      id: "state",
      header: "State",
      sortValue: (v) => v.state,
      cell: (v) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {v.state}
        </span>
      ),
    },
    {
      id: "gstin",
      header: "GSTIN",
      sortValue: (v) => v.gstin,
      cell: (v) => (
        <span className="whitespace-nowrap font-mono text-[11px] text-[#475569]">
          {v.gstin}
        </span>
      ),
    },
    {
      id: "paymentTerms",
      header: "Payment Terms",
      sortValue: (v) => v.paymentTerms,
      cell: (v) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {v.paymentTerms}
        </span>
      ),
    },
    {
      id: "outstandingAmount",
      header: "Outstanding Amount",
      align: "right",
      sortValue: (v) => v.outstandingAmount,
      cell: (v) => (
        <span
          className={`whitespace-nowrap text-[12px] font-medium tabular-nums ${
            v.outstandingAmount > 200000 ? "text-[#B45309]" : "text-[#273142]"
          }`}
        >
          {formatINR(v.outstandingAmount)}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortValue: (v) => v.status,
      cell: (v) => (
        <Badge variant={STATUS_BADGE[v.status].variant} size="xs" dot>
          {STATUS_BADGE[v.status].label}
        </Badge>
      ),
    },
  ];

  const activeDialogVendor =
    dialogState && dialogState.mode !== "create"
      ? records.find((v) => v.id === dialogState.vendor.id) ?? dialogState.vendor
      : null;

  return (
    <MasterListLayout<VendorRecord, VendorFilterKey>
      title="Vendor Master"
      primaryActionLabel="+ New vendor"
      onPrimaryAction={openCreateDialog}
      onExportCsv={() => {
        downloadCsv("vendor-master.csv", filteredRecords, CSV_COLUMNS);
        setFeedback({
          type: "info",
          message: `Exported ${filteredRecords.length} vendor records to CSV.`,
        });
      }}
      onRefresh={resetRecordsToInitial}
      summaryCards={summaryCards}
      tabs={[
        { id: "all", label: "All Vendors", count: counts.total },
        { id: "active", label: "Active", count: counts.active },
        { id: "inactive", label: "Inactive", count: counts.inactive },
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search vendor code, name, contact person, mobile, email, GSTIN or city"
      filterConfigs={dynamicFilterConfigs}
      filterValues={filters}
      onFilterChange={setFilterValue}
      hasActiveFilters={hasActiveFilters}
      onResetFilters={resetFilters}
      columns={columns}
      data={filteredRecords}
      getRowId={(v) => v.id}
      stickyColumnId="vendorCode"
      pageSize={8}
      emptyLabel="No vendors match your current search or filter criteria."
      rowActions={(vendor) => [
        {
          id: "view-details",
          label: "View details",
          onSelect: () => openVendorDetails(vendor),
        },
        {
          id: "quick-view",
          label: "Quick view",
          onSelect: () => openViewDialog(vendor),
        },
        {
          id: "edit",
          label: "Edit",
          onSelect: () => openEditDialog(vendor),
        },
        {
          id: "toggle-status",
          label: vendor.status === "Active" ? "Deactivate" : "Activate",
          onSelect: () =>
            toggleRecordStatus(
              vendor.id,
              (row) => `${row.vendorCode} (${row.vendorName})`,
            ),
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
              "vendors",
            ),
        },
        {
          id: "bulk-deactivate",
          label: "Deactivate selected",
          onSelect: (selected) =>
            bulkUpdateStatus(
              selected.map((row) => row.id),
              "Inactive",
              "vendors",
            ),
        },
        {
          id: "bulk-export",
          label: "Export selected",
          onSelect: (selected) => {
            downloadCsv("vendor-master-selected.csv", selected, CSV_COLUMNS);
            setFeedback({
              type: "info",
              message: `Exported ${selected.length} selected vendors to CSV.`,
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
          dialogState?.mode === "create"
            ? "New Vendor"
            : dialogState?.mode === "edit"
              ? `Edit ${activeDialogVendor?.vendorCode ?? "Vendor"}`
              : activeDialogVendor?.vendorName ?? "Vendor Details"
        }
        subtitle={
          dialogState?.mode === "view"
            ? `${activeDialogVendor?.vendorCode ?? ""} · ${activeDialogVendor?.vendorGroup ?? ""}`
            : "Manage supplier contact details, GSTIN, and payment terms."
        }
        headerBadge={
          dialogState?.mode === "view" && activeDialogVendor ? (
            <Badge
              variant={STATUS_BADGE[activeDialogVendor.status].variant}
              size="xs"
              dot
            >
              {activeDialogVendor.status}
            </Badge>
          ) : undefined
        }
        footer={
          dialogState?.mode === "view" && activeDialogVendor ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="xs"
                label={
                  activeDialogVendor.status === "Active"
                    ? "Deactivate"
                    : "Activate"
                }
                onClick={() =>
                  toggleRecordStatus(
                    activeDialogVendor.id,
                    (row) => `${row.vendorCode} (${row.vendorName})`,
                  )
                }
              />
              <Button
                type="button"
                variant="primary"
                size="xs"
                label="Edit vendor"
                onClick={() => openEditDialog(activeDialogVendor)}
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
                form="vendor-master-form"
                variant="primary"
                size="xs"
                label={
                  dialogState?.mode === "edit" ? "Save changes" : "Create vendor"
                }
              />
            </>
          )
        }
      >
        {dialogState?.mode === "view" && activeDialogVendor ? (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] text-[#7A8799]">Vendor Code</dt>
                <dd className="mt-1 font-mono text-[13px] font-semibold text-[#273142]">
                  {activeDialogVendor.vendorCode}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Vendor Group</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogVendor.vendorGroup}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Contact Person</dt>
                <dd className="mt-1 text-[13px] font-medium text-[#273142]">
                  {activeDialogVendor.contactPerson}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Mobile Number</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#273142]">
                  {activeDialogVendor.mobileNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Email</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogVendor.email}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">City & State</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogVendor.city}, {activeDialogVendor.state}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">GSTIN</dt>
                <dd className="mt-1 font-mono text-[13px] text-[#273142]">
                  {activeDialogVendor.gstin}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Payment Terms</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogVendor.paymentTerms}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">
                  Outstanding Payables
                </dt>
                <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">
                  {formatINR(activeDialogVendor.outstandingAmount)}
                </dd>
              </div>
            </dl>
            {activeDialogVendor.address && (
              <div className="rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] p-3">
                <p className="text-[11px] font-medium text-[#475569]">
                  Registered Address
                </p>
                <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                  {activeDialogVendor.address}
                </p>
              </div>
            )}
          </div>
        ) : (
          <form
            id="vendor-master-form"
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
                label="Vendor Code *"
                size="sm"
                value={formState.vendorCode}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    vendorCode: event.target.value,
                  }))
                }
                placeholder="e.g. VND-019"
              />
              <Input
                label="Vendor Name *"
                size="sm"
                value={formState.vendorName}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    vendorName: event.target.value,
                  }))
                }
                placeholder="e.g. Cipla Med Distributors"
              />
              <div>
                <label
                  htmlFor="vendor-group-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Vendor Group *
                </label>
                <select
                  id="vendor-group-select"
                  value={formState.vendorGroup}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      vendorGroup: event.target.value as VendorGroup,
                    }))
                  }
                  className="h-8 w-full rounded-[6px] border border-[#E1E5EB] bg-white px-2.5 text-[12px] text-[#273142] outline-none focus:border-[#0B57D0]"
                >
                  {VENDOR_GROUP_OPTIONS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Contact Person *"
                size="sm"
                value={formState.contactPerson}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    contactPerson: event.target.value,
                  }))
                }
                placeholder="Primary contact name"
              />
              <Input
                label="Mobile Number *"
                size="sm"
                value={formState.mobileNumber}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    mobileNumber: event.target.value,
                  }))
                }
                placeholder="+91 98400 00000"
              />
              <Input
                label="Email"
                size="sm"
                type="email"
                value={formState.email}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
                placeholder="accounts@vendor.in"
              />
              <Input
                label="City *"
                size="sm"
                value={formState.city}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    city: event.target.value,
                  }))
                }
                placeholder="e.g. Chennai"
              />
              <Input
                label="State *"
                size="sm"
                value={formState.state}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    state: event.target.value,
                  }))
                }
                placeholder="e.g. Tamil Nadu"
              />
              <Input
                label="GSTIN"
                size="sm"
                value={formState.gstin}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    gstin: event.target.value,
                  }))
                }
                placeholder="33AAACS1204F1Z2"
              />
              <div>
                <label
                  htmlFor="vendor-payment-terms-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Payment Terms *
                </label>
                <select
                  id="vendor-payment-terms-select"
                  value={formState.paymentTerms}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      paymentTerms: event.target.value as VendorPaymentTerms,
                    }))
                  }
                  className="h-8 w-full rounded-[6px] border border-[#E1E5EB] bg-white px-2.5 text-[12px] text-[#273142] outline-none focus:border-[#0B57D0]"
                >
                  {PAYMENT_TERMS_OPTIONS.map((term) => (
                    <option key={term} value={term}>
                      {term}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Outstanding Amount (INR)"
                size="sm"
                type="number"
                min="0"
                step="100"
                value={formState.outstandingAmount}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    outstandingAmount: event.target.value,
                  }))
                }
              />
              <div>
                <label
                  htmlFor="vendor-status-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Status
                </label>
                <select
                  id="vendor-status-select"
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
            <Input
              label="Registered Address"
              size="sm"
              value={formState.address}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  address: event.target.value,
                }))
              }
              placeholder="Street, industrial area, city, PIN code"
            />
          </form>
        )}
      </MasterRecordDialog>
    </MasterListLayout>
  );
}
