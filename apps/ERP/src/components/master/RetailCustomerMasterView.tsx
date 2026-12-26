"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, PauseCircle, ShieldCheck, Users } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { Input } from "@erp/ui/components/Input";
import { formatINR } from "@erp/ui/lib/format-currency";
import { MasterListLayout } from "@/components/master/MasterListLayout";
import { MasterRecordDialog } from "@/components/master/MasterRecordDialog";
import { initialRetailCustomers } from "@/data/retail-customers";
import { useMasterListState } from "@/hooks/useMasterListState";
import { downloadCsv, type CsvColumn } from "@/lib/export-csv";
import type {
  MasterFilterConfig,
  MasterSummaryCardItem,
  RecordStatus,
  RegistrationStatus,
  RetailCustomerRecord,
  RetailCustomerType,
} from "@/types/master";

type RetailFilterKey = "state" | "customerType" | "registrationStatus";
type DialogState =
  | { mode: "view"; customer: RetailCustomerRecord }
  | { mode: "edit"; customer: RetailCustomerRecord }
  | { mode: "create" }
  | null;

const CUSTOMER_TYPE_OPTIONS: RetailCustomerType[] = ["Individual", "Retail"];
const REGISTRATION_STATUS_OPTIONS: RegistrationStatus[] = [
  "Registered",
  "Unregistered",
  "Composition",
];

const STATUS_BADGE: Record<RecordStatus, { label: string; variant: BadgeVariant }> = {
  Active: { label: "Active", variant: "success" },
  Inactive: { label: "Inactive", variant: "neutral" },
};

const REGISTRATION_BADGE: Record<RegistrationStatus, BadgeVariant> = {
  Registered: "success",
  Composition: "warning",
  Unregistered: "neutral",
};

const CSV_COLUMNS: CsvColumn<RetailCustomerRecord>[] = [
  { header: "Customer Code", value: (c) => c.customerCode },
  { header: "Customer Name", value: (c) => c.customerName },
  { header: "Customer Type", value: (c) => c.customerType },
  { header: "Mobile Number", value: (c) => c.mobileNumber },
  { header: "Email", value: (c) => c.email },
  { header: "City", value: (c) => c.city },
  { header: "State", value: (c) => c.state },
  { header: "GSTIN", value: (c) => c.gstin },
  { header: "Registration Status", value: (c) => c.registrationStatus },
  { header: "Credit Limit", value: (c) => c.creditLimit.toFixed(2) },
  { header: "Status", value: (c) => c.status },
];

interface RetailCustomerFormState {
  customerCode: string;
  customerName: string;
  customerType: RetailCustomerType;
  mobileNumber: string;
  email: string;
  city: string;
  state: string;
  gstin: string;
  registrationStatus: RegistrationStatus;
  creditLimit: string;
  status: RecordStatus;
  address: string;
}

function toFormState(customer?: RetailCustomerRecord): RetailCustomerFormState {
  if (!customer) {
    return {
      customerCode: "",
      customerName: "",
      customerType: "Individual",
      mobileNumber: "",
      email: "",
      city: "",
      state: "Tamil Nadu",
      gstin: "",
      registrationStatus: "Unregistered",
      creditLimit: "0",
      status: "Active",
      address: "",
    };
  }

  return {
    customerCode: customer.customerCode,
    customerName: customer.customerName,
    customerType: customer.customerType,
    mobileNumber: customer.mobileNumber,
    email: customer.email,
    city: customer.city,
    state: customer.state,
    gstin: customer.gstin === "Unregistered" ? "" : customer.gstin,
    registrationStatus: customer.registrationStatus,
    creditLimit: String(customer.creditLimit),
    status: customer.status,
    address: customer.address,
  };
}

export function RetailCustomerMasterView() {
  const router = useRouter();
  const [dialogState, setDialogState] = useState<DialogState>(null);
  const [formState, setFormState] = useState<RetailCustomerFormState>(() =>
    toFormState(),
  );
  const [formError, setFormError] = useState<string | null>(null);

  const initialFilterConfigs = useMemo<
    MasterFilterConfig<RetailCustomerRecord, RetailFilterKey>[]
  >(() => {
    const states = [...new Set(initialRetailCustomers.map((c) => c.state))].sort();
    return [
      {
        id: "state",
        label: "State",
        allLabel: "All states",
        options: states.map((state) => ({ value: state, label: state })),
        getValue: (c) => c.state,
      },
      {
        id: "customerType",
        label: "Customer Type",
        allLabel: "All customer types",
        options: CUSTOMER_TYPE_OPTIONS.map((type) => ({
          value: type,
          label: type,
        })),
        getValue: (c) => c.customerType,
      },
      {
        id: "registrationStatus",
        label: "Registration Status",
        allLabel: "All registration statuses",
        options: REGISTRATION_STATUS_OPTIONS.map((status) => ({
          value: status,
          label: status,
        })),
        getValue: (c) => c.registrationStatus,
      },
    ];
  }, []);

  const getSearchText = useMemo(
    () => (c: RetailCustomerRecord) => [
      c.customerCode,
      c.customerName,
      c.mobileNumber,
      c.email,
      c.gstin,
      c.city,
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
  } = useMasterListState<RetailCustomerRecord, RetailFilterKey>({
    initialData: initialRetailCustomers,
    filterConfigs: initialFilterConfigs,
    getSearchText,
  });

  const dynamicFilterConfigs = useMemo<
    MasterFilterConfig<RetailCustomerRecord, RetailFilterKey>[]
  >(() => {
    const states = [...new Set(records.map((c) => c.state))].sort();
    return [
      {
        id: "state",
        label: "State",
        allLabel: "All states",
        options: states.map((state) => ({ value: state, label: state })),
        getValue: (c) => c.state,
      },
      {
        id: "customerType",
        label: "Customer Type",
        allLabel: "All customer types",
        options: CUSTOMER_TYPE_OPTIONS.map((type) => ({
          value: type,
          label: type,
        })),
        getValue: (c) => c.customerType,
      },
      {
        id: "registrationStatus",
        label: "Registration Status",
        allLabel: "All registration statuses",
        options: REGISTRATION_STATUS_OPTIONS.map((status) => ({
          value: status,
          label: status,
        })),
        getValue: (c) => c.registrationStatus,
      },
    ];
  }, [records]);

  const counts = useMemo(() => {
    const active = records.filter((c) => c.status === "Active").length;
    const inactive = records.length - active;
    const registered = records.filter(
      (c) => c.registrationStatus === "Registered",
    ).length;
    return {
      total: records.length,
      active,
      inactive,
      registered,
    };
  }, [records]);

  const summaryCards: MasterSummaryCardItem[] = [
    {
      id: "total-retail-customers",
      label: "Total Retail Customers",
      value: counts.total,
      description: "Walk-in & store retail accounts",
      icon: <Users size={14} />,
      iconClassName: "bg-[#EEF4FF] text-[#0B57D0]",
    },
    {
      id: "active-retail-customers",
      label: "Active Customers",
      value: counts.active,
      description: "Enabled for POS & retail billing",
      icon: <CheckCircle2 size={14} />,
      iconClassName: "bg-[#EDF8F1] text-[#18794E]",
    },
    {
      id: "inactive-retail-customers",
      label: "Inactive Customers",
      value: counts.inactive,
      description: "Dormant retail accounts",
      icon: <PauseCircle size={14} />,
      iconClassName: "bg-[#F1F3F6] text-[#64748B]",
    },
    {
      id: "registered-retail-customers",
      label: "Registered Customers",
      value: counts.registered,
      description: "Regular GSTIN-registered parties",
      icon: <ShieldCheck size={14} />,
      iconClassName: "bg-[#FFF5E5] text-[#A16207]",
    },
  ];

  const openCreateDialog = () => {
    setFormState(toFormState());
    setFormError(null);
    setDialogState({ mode: "create" });
  };

  const openEditDialog = (customer: RetailCustomerRecord) => {
    setFormState(toFormState(customer));
    setFormError(null);
    setDialogState({ mode: "edit", customer });
  };

  const openViewDialog = (customer: RetailCustomerRecord) => {
    setFormError(null);
    setDialogState({ mode: "view", customer });
  };

  const openCustomerDetails = (customer: RetailCustomerRecord) => {
    try {
      window.sessionStorage.setItem(`erp-master-retail-customer-${customer.id}`, JSON.stringify(customer));
    } catch {
      // The detail page falls back to the bundled retail customer records.
    }
    router.push(`/master/retail-customers/${encodeURIComponent(customer.id)}`);
  };

  const handleSaveForm = (event: React.FormEvent) => {
    event.preventDefault();
    const customerCode = formState.customerCode.trim().toUpperCase();
    const customerName = formState.customerName.trim();
    const mobileNumber = formState.mobileNumber.trim();
    const city = formState.city.trim();
    const state = formState.state.trim();
    const creditLimit = Number(formState.creditLimit || "0");

    if (!customerCode || !customerName || !mobileNumber || !city || !state) {
      setFormError(
        "Customer code, name, mobile number, city, and state are required.",
      );
      return;
    }

    if (Number.isNaN(creditLimit) || creditLimit < 0) {
      setFormError("Credit limit must be a non-negative number.");
      return;
    }

    if (
      formState.registrationStatus !== "Unregistered" &&
      formState.gstin.trim().length === 0
    ) {
      setFormError("GSTIN is required for Registered or Composition accounts.");
      return;
    }

    const duplicateCode = records.some(
      (existing) =>
        existing.customerCode.toUpperCase() === customerCode &&
        (dialogState?.mode !== "edit" ||
          existing.id !== dialogState.customer.id),
    );
    if (duplicateCode) {
      setFormError(`Customer code "${customerCode}" already exists.`);
      return;
    }

    const nextRecord: RetailCustomerRecord = {
      id:
        dialogState?.mode === "edit"
          ? dialogState.customer.id
          : `ret-${customerCode.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      customerCode,
      customerName,
      customerType: formState.customerType,
      mobileNumber,
      email: formState.email.trim() || "customer@retail.in",
      city,
      state,
      gstin:
        formState.registrationStatus === "Unregistered"
          ? "Unregistered"
          : formState.gstin.trim().toUpperCase(),
      registrationStatus: formState.registrationStatus,
      creditLimit,
      status: formState.status,
      address: formState.address.trim() || `${city}, ${state}`,
      loyaltyPoints:
        dialogState?.mode === "edit" ? dialogState.customer.loyaltyPoints : 0,
    };

    upsertRecord(
      nextRecord,
      dialogState?.mode === "edit" ? "edit" : "create",
      `${nextRecord.customerCode} (${nextRecord.customerName})`,
    );
    setDialogState(null);
  };

  const columns: DataTableColumn<RetailCustomerRecord>[] = [
    {
      id: "customerCode",
      header: "Customer Code",
      width: "125px",
      hideable: false,
      sortValue: (c) => c.customerCode,
      cell: (c) => (
        <button
          type="button"
          onClick={() => openCustomerDetails(c)}
          className="whitespace-nowrap font-mono text-[12px] font-semibold text-[#0B57D0] hover:underline"
        >
          {c.customerCode}
        </button>
      ),
    },
    {
      id: "customerName",
      header: "Customer Name",
      width: "215px",
      hideable: false,
      sortValue: (c) => c.customerName,
      cell: (c) => (
        <div className="min-w-0">
          <p className="truncate text-[12px] font-medium text-[#273142]">
            {c.customerName}
          </p>
          <p className="mt-0.5 truncate text-[10px] text-[#8993A4]">
            {c.email}
          </p>
        </div>
      ),
    },
    {
      id: "customerType",
      header: "Customer Type",
      sortValue: (c) => c.customerType,
      cell: (c) => (
        <Badge
          variant={c.customerType === "Retail" ? "info" : "neutral"}
          size="xs"
        >
          {c.customerType}
        </Badge>
      ),
    },
    {
      id: "mobileNumber",
      header: "Mobile Number",
      sortValue: (c) => c.mobileNumber,
      cell: (c) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {c.mobileNumber}
        </span>
      ),
    },
    {
      id: "city",
      header: "City",
      sortValue: (c) => c.city,
      cell: (c) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {c.city}
        </span>
      ),
    },
    {
      id: "state",
      header: "State",
      sortValue: (c) => c.state,
      cell: (c) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {c.state}
        </span>
      ),
    },
    {
      id: "gstin",
      header: "GSTIN",
      sortValue: (c) => c.gstin,
      cell: (c) => (
        <span className="whitespace-nowrap font-mono text-[11px] text-[#475569]">
          {c.gstin}
        </span>
      ),
    },
    {
      id: "registrationStatus",
      header: "Registration Status",
      sortValue: (c) => c.registrationStatus,
      cell: (c) => (
        <Badge variant={REGISTRATION_BADGE[c.registrationStatus]} size="xs">
          {c.registrationStatus}
        </Badge>
      ),
    },
    {
      id: "creditLimit",
      header: "Credit Limit",
      align: "right",
      sortValue: (c) => c.creditLimit,
      cell: (c) => (
        <span className="whitespace-nowrap text-[12px] font-medium tabular-nums text-[#273142]">
          {formatINR(c.creditLimit)}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortValue: (c) => c.status,
      cell: (c) => (
        <Badge variant={STATUS_BADGE[c.status].variant} size="xs" dot>
          {STATUS_BADGE[c.status].label}
        </Badge>
      ),
    },
  ];

  const activeDialogCustomer =
    dialogState && dialogState.mode !== "create"
      ? records.find((c) => c.id === dialogState.customer.id) ??
        dialogState.customer
      : null;

  return (
    <MasterListLayout<RetailCustomerRecord, RetailFilterKey>
      title="Customer Retail Master"
      primaryActionLabel="+ New retail customer"
      onPrimaryAction={openCreateDialog}
      onExportCsv={() => {
        downloadCsv("retail-customers.csv", filteredRecords, CSV_COLUMNS);
        setFeedback({
          type: "info",
          message: `Exported ${filteredRecords.length} retail customer records to CSV.`,
        });
      }}
      onRefresh={resetRecordsToInitial}
      summaryCards={summaryCards}
      tabs={[
        { id: "all", label: "All Customers", count: counts.total },
        { id: "active", label: "Active", count: counts.active },
        { id: "inactive", label: "Inactive", count: counts.inactive },
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search customer code, name, mobile, email, GSTIN or city"
      filterConfigs={dynamicFilterConfigs}
      filterValues={filters}
      onFilterChange={setFilterValue}
      hasActiveFilters={hasActiveFilters}
      onResetFilters={resetFilters}
      columns={columns}
      data={filteredRecords}
      getRowId={(c) => c.id}
      stickyColumnId="customerCode"
      pageSize={8}
      emptyLabel="No retail customers match your current search or filter criteria."
      rowActions={(customer) => [
        {
          id: "view-details",
          label: "View details",
          onSelect: () => openCustomerDetails(customer),
        },
        {
          id: "quick-view",
          label: "Quick view",
          onSelect: () => openViewDialog(customer),
        },
        {
          id: "edit",
          label: "Edit",
          onSelect: () => openEditDialog(customer),
        },
        {
          id: "toggle-status",
          label: customer.status === "Active" ? "Deactivate" : "Activate",
          onSelect: () =>
            toggleRecordStatus(
              customer.id,
              (row) => `${row.customerCode} (${row.customerName})`,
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
              "retail customers",
            ),
        },
        {
          id: "bulk-deactivate",
          label: "Deactivate selected",
          onSelect: (selected) =>
            bulkUpdateStatus(
              selected.map((row) => row.id),
              "Inactive",
              "retail customers",
            ),
        },
        {
          id: "bulk-export",
          label: "Export selected",
          onSelect: (selected) => {
            downloadCsv("retail-customers-selected.csv", selected, CSV_COLUMNS);
            setFeedback({
              type: "info",
              message: `Exported ${selected.length} selected retail customers to CSV.`,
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
            ? "New Retail Customer"
            : dialogState?.mode === "edit"
              ? `Edit ${activeDialogCustomer?.customerCode ?? "Customer"}`
              : activeDialogCustomer?.customerName ?? "Retail Customer Details"
        }
        subtitle={
          dialogState?.mode === "view"
            ? `${activeDialogCustomer?.customerCode ?? ""} · ${activeDialogCustomer?.customerType ?? ""} Customer`
            : "Manage retail customer profile, GST registration, and credit limit."
        }
        headerBadge={
          dialogState?.mode === "view" && activeDialogCustomer ? (
            <Badge
              variant={STATUS_BADGE[activeDialogCustomer.status].variant}
              size="xs"
              dot
            >
              {activeDialogCustomer.status}
            </Badge>
          ) : undefined
        }
        footer={
          dialogState?.mode === "view" && activeDialogCustomer ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="xs"
                label={
                  activeDialogCustomer.status === "Active"
                    ? "Deactivate"
                    : "Activate"
                }
                onClick={() =>
                  toggleRecordStatus(
                    activeDialogCustomer.id,
                    (row) => `${row.customerCode} (${row.customerName})`,
                  )
                }
              />
              <Button
                type="button"
                variant="primary"
                size="xs"
                label="Edit customer"
                onClick={() => openEditDialog(activeDialogCustomer)}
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
                form="retail-customer-form"
                variant="primary"
                size="xs"
                label={
                  dialogState?.mode === "edit"
                    ? "Save changes"
                    : "Create customer"
                }
              />
            </>
          )
        }
      >
        {dialogState?.mode === "view" && activeDialogCustomer ? (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] text-[#7A8799]">Customer Code</dt>
                <dd className="mt-1 font-mono text-[13px] font-semibold text-[#273142]">
                  {activeDialogCustomer.customerCode}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Customer Type</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogCustomer.customerType}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Mobile Number</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#273142]">
                  {activeDialogCustomer.mobileNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Email</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogCustomer.email}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">City & State</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogCustomer.city}, {activeDialogCustomer.state}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">GSTIN</dt>
                <dd className="mt-1 font-mono text-[13px] text-[#273142]">
                  {activeDialogCustomer.gstin}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">
                  Registration Status
                </dt>
                <dd className="mt-1">
                  <Badge
                    variant={
                      REGISTRATION_BADGE[activeDialogCustomer.registrationStatus]
                    }
                    size="xs"
                  >
                    {activeDialogCustomer.registrationStatus}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Credit Limit</dt>
                <dd className="mt-1 text-[13px] font-medium tabular-nums text-[#273142]">
                  {formatINR(activeDialogCustomer.creditLimit)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Loyalty Points</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#475569]">
                  {activeDialogCustomer.loyaltyPoints} pts
                </dd>
              </div>
            </dl>
            {activeDialogCustomer.address && (
              <div className="rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] p-3">
                <p className="text-[11px] font-medium text-[#475569]">
                  Address
                </p>
                <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                  {activeDialogCustomer.address}
                </p>
              </div>
            )}
          </div>
        ) : (
          <form
            id="retail-customer-form"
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
                label="Customer Code *"
                size="sm"
                value={formState.customerCode}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    customerCode: event.target.value,
                  }))
                }
                placeholder="e.g. RET-019"
              />
              <Input
                label="Customer Name *"
                size="sm"
                value={formState.customerName}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    customerName: event.target.value,
                  }))
                }
                placeholder="e.g. Deepa Narayanan"
              />
              <div>
                <label
                  htmlFor="retail-type-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Customer Type *
                </label>
                <select
                  id="retail-type-select"
                  value={formState.customerType}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      customerType: event.target.value as RetailCustomerType,
                    }))
                  }
                  className="h-8 w-full rounded-[6px] border border-[#E1E5EB] bg-white px-2.5 text-[12px] text-[#273142] outline-none focus:border-[#0B57D0]"
                >
                  {CUSTOMER_TYPE_OPTIONS.map((typeOption) => (
                    <option key={typeOption} value={typeOption}>
                      {typeOption}
                    </option>
                  ))}
                </select>
              </div>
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
                placeholder="customer@email.com"
              />
              <div>
                <label
                  htmlFor="retail-registration-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Registration Status
                </label>
                <select
                  id="retail-registration-select"
                  value={formState.registrationStatus}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      registrationStatus: event.target
                        .value as RegistrationStatus,
                    }))
                  }
                  className="h-8 w-full rounded-[6px] border border-[#E1E5EB] bg-white px-2.5 text-[12px] text-[#273142] outline-none focus:border-[#0B57D0]"
                >
                  {REGISTRATION_STATUS_OPTIONS.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusOption}
                    </option>
                  ))}
                </select>
              </div>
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
                placeholder="Required for Registered / Composition"
                disabled={formState.registrationStatus === "Unregistered"}
              />
              <Input
                label="Credit Limit (INR)"
                size="sm"
                type="number"
                min="0"
                step="100"
                value={formState.creditLimit}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    creditLimit: event.target.value,
                  }))
                }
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
              <div>
                <label
                  htmlFor="retail-status-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Status
                </label>
                <select
                  id="retail-status-select"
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
              label="Address"
              size="sm"
              value={formState.address}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  address: event.target.value,
                }))
              }
              placeholder="Street, locality, city, PIN code"
            />
          </form>
        )}
      </MasterRecordDialog>
    </MasterListLayout>
  );
}
