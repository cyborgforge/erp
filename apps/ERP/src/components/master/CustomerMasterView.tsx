"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, PauseCircle, Users } from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { Input } from "@erp/ui/components/Input";
import { formatINR } from "@erp/ui/lib/format-currency";
import { MasterListLayout } from "@/components/master/MasterListLayout";
import { MasterRecordDialog } from "@/components/master/MasterRecordDialog";
import { initialCustomers } from "@/data/customers";
import { useMasterListState } from "@/hooks/useMasterListState";
import { downloadCsv, type CsvColumn } from "@/lib/export-csv";
import type {
  CreditStatus,
  CustomerGroup,
  CustomerRecord,
  MasterFilterConfig,
  MasterSummaryCardItem,
  RecordStatus,
} from "@/types/master";

type CustomerFilterKey = "customerGroup" | "state" | "creditStatus";
type DialogState =
  | { mode: "view"; customer: CustomerRecord }
  | { mode: "edit"; customer: CustomerRecord }
  | { mode: "create" }
  | null;

const CUSTOMER_GROUP_OPTIONS: CustomerGroup[] = [
  "Retail",
  "Wholesale",
  "Distributor",
  "Hospital",
  "Pharmacy",
];

const CREDIT_STATUS_OPTIONS: CreditStatus[] = [
  "Within Limit",
  "Near Limit",
  "Overdue",
  "No Credit",
];

const STATUS_BADGE: Record<RecordStatus, { label: string; variant: BadgeVariant }> = {
  Active: { label: "Active", variant: "success" },
  Inactive: { label: "Inactive", variant: "neutral" },
};

const CREDIT_STATUS_BADGE: Record<CreditStatus, BadgeVariant> = {
  "Within Limit": "success",
  "Near Limit": "warning",
  Overdue: "danger",
  "No Credit": "neutral",
};

const CSV_COLUMNS: CsvColumn<CustomerRecord>[] = [
  { header: "Customer Code", value: (c) => c.customerCode },
  { header: "Customer Name", value: (c) => c.customerName },
  { header: "Customer Group", value: (c) => c.customerGroup },
  { header: "Phone Number", value: (c) => c.phoneNumber },
  { header: "Email", value: (c) => c.email },
  { header: "City", value: (c) => c.city },
  { header: "State", value: (c) => c.state },
  { header: "GSTIN", value: (c) => c.gstin },
  { header: "Credit Limit", value: (c) => c.creditLimit.toFixed(2) },
  { header: "Outstanding Amount", value: (c) => c.outstandingAmount.toFixed(2) },
  { header: "Credit Status", value: (c) => c.creditStatus },
  { header: "Status", value: (c) => c.status },
];

interface CustomerFormState {
  customerCode: string;
  customerName: string;
  customerGroup: CustomerGroup;
  phoneNumber: string;
  email: string;
  city: string;
  state: string;
  gstin: string;
  creditLimit: string;
  outstandingAmount: string;
  creditStatus: CreditStatus;
  status: RecordStatus;
  address: string;
  paymentTerms: string;
}

function toFormState(customer?: CustomerRecord): CustomerFormState {
  if (!customer) {
    return {
      customerCode: "",
      customerName: "",
      customerGroup: "Pharmacy",
      phoneNumber: "",
      email: "",
      city: "",
      state: "Tamil Nadu",
      gstin: "",
      creditLimit: "100000",
      outstandingAmount: "0",
      creditStatus: "Within Limit",
      status: "Active",
      address: "",
      paymentTerms: "Net 30 days",
    };
  }

  return {
    customerCode: customer.customerCode,
    customerName: customer.customerName,
    customerGroup: customer.customerGroup,
    phoneNumber: customer.phoneNumber,
    email: customer.email,
    city: customer.city,
    state: customer.state,
    gstin: customer.gstin,
    creditLimit: String(customer.creditLimit),
    outstandingAmount: String(customer.outstandingAmount),
    creditStatus: customer.creditStatus,
    status: customer.status,
    address: customer.address,
    paymentTerms: customer.paymentTerms,
  };
}

export function CustomerMasterView() {
  const router = useRouter();
  const [dialogState, setDialogState] = useState<DialogState>(null);
  const [formState, setFormState] = useState<CustomerFormState>(() =>
    toFormState(),
  );
  const [formError, setFormError] = useState<string | null>(null);

  const initialFilterConfigs = useMemo<
    MasterFilterConfig<CustomerRecord, CustomerFilterKey>[]
  >(() => {
    const states = [...new Set(initialCustomers.map((c) => c.state))].sort();

    return [
      {
        id: "customerGroup",
        label: "Customer Group",
        allLabel: "All customer groups",
        options: CUSTOMER_GROUP_OPTIONS.map((group) => ({
          value: group,
          label: group,
        })),
        getValue: (customer) => customer.customerGroup,
      },
      {
        id: "state",
        label: "State",
        allLabel: "All states",
        options: states.map((state) => ({ value: state, label: state })),
        getValue: (customer) => customer.state,
      },
      {
        id: "creditStatus",
        label: "Credit Status",
        allLabel: "All credit statuses",
        options: CREDIT_STATUS_OPTIONS.map((status) => ({
          value: status,
          label: status,
        })),
        getValue: (customer) => customer.creditStatus,
      },
    ];
  }, []);

  const getSearchText = useMemo(
    () => (customer: CustomerRecord) => [
      customer.customerCode,
      customer.customerName,
      customer.phoneNumber,
      customer.email,
      customer.gstin,
      customer.city,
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
  } = useMasterListState<CustomerRecord, CustomerFilterKey>({
    initialData: initialCustomers,
    filterConfigs: initialFilterConfigs,
    getSearchText,
  });

  const dynamicFilterConfigs = useMemo<
    MasterFilterConfig<CustomerRecord, CustomerFilterKey>[]
  >(() => {
    const states = [...new Set(records.map((c) => c.state))].sort();

    return [
      {
        id: "customerGroup",
        label: "Customer Group",
        allLabel: "All customer groups",
        options: CUSTOMER_GROUP_OPTIONS.map((group) => ({
          value: group,
          label: group,
        })),
        getValue: (customer) => customer.customerGroup,
      },
      {
        id: "state",
        label: "State",
        allLabel: "All states",
        options: states.map((state) => ({ value: state, label: state })),
        getValue: (customer) => customer.state,
      },
      {
        id: "creditStatus",
        label: "Credit Status",
        allLabel: "All credit statuses",
        options: CREDIT_STATUS_OPTIONS.map((status) => ({
          value: status,
          label: status,
        })),
        getValue: (customer) => customer.creditStatus,
      },
    ];
  }, [records]);

  const counts = useMemo(() => {
    const active = records.filter((c) => c.status === "Active").length;
    const inactive = records.length - active;
    const withOutstanding = records.filter((c) => c.outstandingAmount > 0);
    const totalOutstanding = withOutstanding.reduce(
      (sum, c) => sum + c.outstandingAmount,
      0,
    );

    return {
      total: records.length,
      active,
      inactive,
      withOutstandingCount: withOutstanding.length,
      totalOutstanding,
    };
  }, [records]);

  const summaryCards: MasterSummaryCardItem[] = [
    {
      id: "total-customers",
      label: "Total Customers",
      value: counts.total,
      description: "Registered B2B & retail parties",
      icon: <Users size={14} />,
      iconClassName: "bg-[#EEF4FF] text-[#0B57D0]",
    },
    {
      id: "active-customers",
      label: "Active Customers",
      value: counts.active,
      description: "Enabled for invoicing & orders",
      icon: <CheckCircle2 size={14} />,
      iconClassName: "bg-[#EDF8F1] text-[#18794E]",
    },
    {
      id: "inactive-customers",
      label: "Inactive Customers",
      value: counts.inactive,
      description: "Dormant or suspended accounts",
      icon: <PauseCircle size={14} />,
      iconClassName: "bg-[#F1F3F6] text-[#64748B]",
    },
    {
      id: "outstanding-credit",
      label: "Customers with Outstanding Credit",
      value: counts.withOutstandingCount,
      description: `${formatINR(counts.totalOutstanding)} total receivable`,
      icon: <CreditCard size={14} />,
      iconClassName: "bg-[#FFF5E5] text-[#A16207]",
    },
  ];

  const openCreateDialog = () => {
    setFormState(toFormState());
    setFormError(null);
    setDialogState({ mode: "create" });
  };

  const openEditDialog = (customer: CustomerRecord) => {
    setFormState(toFormState(customer));
    setFormError(null);
    setDialogState({ mode: "edit", customer });
  };

  const openViewDialog = (customer: CustomerRecord) => {
    setFormError(null);
    setDialogState({ mode: "view", customer });
  };

  const openCustomerDetails = (customer: CustomerRecord) => {
    try {
      window.sessionStorage.setItem(
        `erp-master-customer-${customer.id}`,
        JSON.stringify(customer),
      );
    } catch {
      // The detail route can fall back to the bundled master records.
    }
    router.push(`/master/customers/${encodeURIComponent(customer.id)}`);
  };

  const handleSaveForm = (event: React.FormEvent) => {
    event.preventDefault();
    const customerCode = formState.customerCode.trim().toUpperCase();
    const customerName = formState.customerName.trim();
    const phoneNumber = formState.phoneNumber.trim();
    const city = formState.city.trim();
    const state = formState.state.trim();
    const gstin = formState.gstin.trim().toUpperCase();
    const creditLimit = Number(formState.creditLimit || "0");
    const outstandingAmount = Number(formState.outstandingAmount || "0");

    if (!customerCode || !customerName || !phoneNumber || !city || !state) {
      setFormError(
        "Customer code, name, phone number, city, and state are required.",
      );
      return;
    }

    if (
      Number.isNaN(creditLimit) ||
      creditLimit < 0 ||
      Number.isNaN(outstandingAmount) ||
      outstandingAmount < 0
    ) {
      setFormError("Credit limit and outstanding amount must be non-negative.");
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

    const nextRecord: CustomerRecord = {
      id:
        dialogState?.mode === "edit"
          ? dialogState.customer.id
          : `cust-${customerCode.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      customerCode,
      customerName,
      customerGroup: formState.customerGroup,
      phoneNumber,
      email: formState.email.trim() || "accounts@customer.in",
      city,
      state,
      gstin: gstin || "UNREGISTERED",
      creditLimit,
      outstandingAmount,
      creditStatus: formState.creditStatus,
      status: formState.status,
      address: formState.address.trim() || `${city}, ${state}`,
      paymentTerms: formState.paymentTerms.trim() || "Net 30 days",
    };

    upsertRecord(
      nextRecord,
      dialogState?.mode === "edit" ? "edit" : "create",
      `${nextRecord.customerCode} (${nextRecord.customerName})`,
    );
    setDialogState(null);
  };

  const columns: DataTableColumn<CustomerRecord>[] = [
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
      width: "220px",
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
      id: "customerGroup",
      header: "Customer Group",
      sortValue: (c) => c.customerGroup,
      cell: (c) => (
        <Badge variant="info" size="xs">
          {c.customerGroup}
        </Badge>
      ),
    },
    {
      id: "phoneNumber",
      header: "Phone Number",
      sortValue: (c) => c.phoneNumber,
      cell: (c) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {c.phoneNumber}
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
      id: "creditLimit",
      header: "Credit Limit",
      align: "right",
      sortValue: (c) => c.creditLimit,
      cell: (c) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {formatINR(c.creditLimit)}
        </span>
      ),
    },
    {
      id: "outstandingAmount",
      header: "Outstanding Amount",
      align: "right",
      sortValue: (c) => c.outstandingAmount,
      cell: (c) => (
        <span
          className={`whitespace-nowrap text-[12px] font-medium tabular-nums ${
            c.creditStatus === "Overdue"
              ? "text-[#DC2626]"
              : "text-[#273142]"
          }`}
        >
          {formatINR(c.outstandingAmount)}
        </span>
      ),
    },
    {
      id: "creditStatus",
      header: "Credit Status",
      sortValue: (c) => c.creditStatus,
      cell: (c) => (
        <Badge variant={CREDIT_STATUS_BADGE[c.creditStatus]} size="xs">
          {c.creditStatus}
        </Badge>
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
    <MasterListLayout<CustomerRecord, CustomerFilterKey>
      title="Customer Master"
      primaryActionLabel="+ New customer"
      onPrimaryAction={openCreateDialog}
      onExportCsv={() => {
        downloadCsv("customer-master.csv", filteredRecords, CSV_COLUMNS);
        setFeedback({
          type: "info",
          message: `Exported ${filteredRecords.length} customer records to CSV.`,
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
      searchPlaceholder="Search customer code, name, phone, email, GSTIN or city"
      filterConfigs={dynamicFilterConfigs}
      filterValues={filters}
      onFilterChange={setFilterValue}
      hasActiveFilters={hasActiveFilters}
      onResetFilters={resetFilters}
      columns={columns}
      data={filteredRecords}
      getRowId={(customer) => customer.id}
      stickyColumnId="customerCode"
      pageSize={8}
      emptyLabel="No customers match your current search or filter criteria."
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
              "customers",
            ),
        },
        {
          id: "bulk-deactivate",
          label: "Deactivate selected",
          onSelect: (selected) =>
            bulkUpdateStatus(
              selected.map((row) => row.id),
              "Inactive",
              "customers",
            ),
        },
        {
          id: "bulk-export",
          label: "Export selected",
          onSelect: (selected) => {
            downloadCsv("customer-master-selected.csv", selected, CSV_COLUMNS);
            setFeedback({
              type: "info",
              message: `Exported ${selected.length} selected customers to CSV.`,
            });
          },
        },
      ]}
      feedback={feedback}
      onDismissFeedback={() => setFeedback(null)}
    >
      {/* View / Edit / Create Customer Dialog */}
      <MasterRecordDialog
        open={dialogState !== null}
        onOpenChange={(open) => {
          if (!open) setDialogState(null);
        }}
        title={
          dialogState?.mode === "create"
            ? "New Customer"
            : dialogState?.mode === "edit"
              ? `Edit ${activeDialogCustomer?.customerCode ?? "Customer"}`
              : activeDialogCustomer?.customerName ?? "Customer Details"
        }
        subtitle={
          dialogState?.mode === "view"
            ? `${activeDialogCustomer?.customerCode ?? ""} · ${activeDialogCustomer?.customerGroup ?? ""}`
            : "Manage customer billing profile, GSTIN, and credit limits."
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
                form="customer-master-form"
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
                <dt className="text-[11px] text-[#7A8799]">Customer Group</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeDialogCustomer.customerGroup}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Phone Number</dt>
                <dd className="mt-1 text-[13px] tabular-nums text-[#273142]">
                  {activeDialogCustomer.phoneNumber}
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
                <dt className="text-[11px] text-[#7A8799]">Credit Limit</dt>
                <dd className="mt-1 text-[13px] font-medium tabular-nums text-[#273142]">
                  {formatINR(activeDialogCustomer.creditLimit)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">
                  Outstanding Amount
                </dt>
                <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">
                  {formatINR(activeDialogCustomer.outstandingAmount)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Credit Status</dt>
                <dd className="mt-1">
                  <Badge
                    variant={
                      CREDIT_STATUS_BADGE[activeDialogCustomer.creditStatus]
                    }
                    size="xs"
                  >
                    {activeDialogCustomer.creditStatus}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Payment Terms</dt>
                <dd className="mt-1 text-[13px] text-[#475569]">
                  {activeDialogCustomer.paymentTerms}
                </dd>
              </div>
            </dl>
            {activeDialogCustomer.address && (
              <div className="rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] p-3">
                <p className="text-[11px] font-medium text-[#475569]">
                  Billing Address
                </p>
                <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                  {activeDialogCustomer.address}
                </p>
              </div>
            )}
          </div>
        ) : (
          <form
            id="customer-master-form"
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
                placeholder="e.g. CUS-019"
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
                placeholder="e.g. Sri Lakshmi Medicals"
              />
              <div>
                <label
                  htmlFor="customer-group-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Customer Group *
                </label>
                <select
                  id="customer-group-select"
                  value={formState.customerGroup}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      customerGroup: event.target.value as CustomerGroup,
                    }))
                  }
                  className="h-8 w-full rounded-[6px] border border-[#E1E5EB] bg-white px-2.5 text-[12px] text-[#273142] outline-none focus:border-[#0B57D0]"
                >
                  {CUSTOMER_GROUP_OPTIONS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Phone Number *"
                size="sm"
                value={formState.phoneNumber}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    phoneNumber: event.target.value,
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
                placeholder="accounts@business.in"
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
                placeholder="33AABCS1429B1Z5"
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
                  htmlFor="customer-credit-status-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Credit Status
                </label>
                <select
                  id="customer-credit-status-select"
                  value={formState.creditStatus}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      creditStatus: event.target.value as CreditStatus,
                    }))
                  }
                  className="h-8 w-full rounded-[6px] border border-[#E1E5EB] bg-white px-2.5 text-[12px] text-[#273142] outline-none focus:border-[#0B57D0]"
                >
                  {CREDIT_STATUS_OPTIONS.map((creditStatus) => (
                    <option key={creditStatus} value={creditStatus}>
                      {creditStatus}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="customer-status-select"
                  className="mb-1.5 block text-[14px] font-medium text-[#334155]"
                >
                  Status
                </label>
                <select
                  id="customer-status-select"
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
              label="Billing Address"
              size="sm"
              value={formState.address}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  address: event.target.value,
                }))
              }
              placeholder="Street, area, city, PIN code"
            />
          </form>
        )}
      </MasterRecordDialog>
    </MasterListLayout>
  );
}
