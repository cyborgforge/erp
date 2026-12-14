"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  ReceiptText,
} from "lucide-react";
import { Badge } from "@erp/ui/components/Badge";
import type { BadgeVariant } from "@erp/ui/components/Badge";
import { Button } from "@erp/ui/components/Button";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { MasterListLayout } from "@/components/master/MasterListLayout";
import { MasterRecordDialog } from "@/components/master/MasterRecordDialog";
import { initialLedgerTransactions } from "@/data/ledger-transactions";
import { useMasterListState } from "@/hooks/useMasterListState";
import { downloadCsv, type CsvColumn } from "@/lib/export-csv";
import {
  formatDisplayDate,
  formatINR,
  formatINRPrecise,
} from "@/lib/formatters";
import type {
  FinancialYear,
  LedgerTabId,
  LedgerTransactionRecord,
  LedgerTransactionType,
  MasterFilterConfig,
  MasterSummaryCardItem,
} from "@/types/master";

type LedgerFilterKey = "transactionType" | "accountName" | "financialYear";

type DialogState =
  | { mode: "transaction"; record: LedgerTransactionRecord }
  | { mode: "account"; record: LedgerTransactionRecord }
  | { mode: "reference"; record: LedgerTransactionRecord }
  | null;

const TRANSACTION_TYPE_OPTIONS: LedgerTransactionType[] = [
  "Receivables",
  "Payables",
  "Income",
  "Expenses",
];

const FINANCIAL_YEARS: FinancialYear[] = ["FY 2025-26", "FY 2026-27"];

const TYPE_BADGE: Record<LedgerTransactionType, BadgeVariant> = {
  Receivables: "info",
  Payables: "warning",
  Income: "success",
  Expenses: "neutral",
};

const CSV_COLUMNS: CsvColumn<LedgerTransactionRecord>[] = [
  { header: "Transaction ID", value: (t) => t.transactionId },
  { header: "Transaction Date", value: (t) => t.transactionDate },
  { header: "Voucher Number", value: (t) => t.voucherNumber },
  { header: "Reference Number", value: (t) => t.referenceNumber },
  { header: "Account Name", value: (t) => t.accountName },
  { header: "Party Name", value: (t) => t.partyName },
  { header: "Transaction Type", value: (t) => t.transactionType },
  { header: "Description", value: (t) => t.description },
  { header: "Debit Amount", value: (t) => t.debitAmount.toFixed(2) },
  { header: "Credit Amount", value: (t) => t.creditAmount.toFixed(2) },
  { header: "Balance", value: (t) => t.balance.toFixed(2) },
  { header: "Financial Year", value: (t) => t.financialYear },
];

function matchLedgerTab(
  record: LedgerTransactionRecord,
  tabId: LedgerTabId,
): boolean {
  switch (tabId) {
    case "receivables":
      return record.transactionType === "Receivables";
    case "payables":
      return record.transactionType === "Payables";
    case "income":
      return record.transactionType === "Income";
    case "expenses":
      return record.transactionType === "Expenses";
    case "all":
    default:
      return true;
  }
}

export function LedgerTransactionsView() {
  const [dialogState, setDialogState] = useState<DialogState>(null);

  const filterConfigs = useMemo<
    MasterFilterConfig<LedgerTransactionRecord, LedgerFilterKey>[]
  >(() => {
    const accounts = [
      ...new Set(initialLedgerTransactions.map((t) => t.accountName)),
    ].sort();

    return [
      {
        id: "transactionType",
        label: "Transaction Type",
        allLabel: "All transaction types",
        options: TRANSACTION_TYPE_OPTIONS.map((type) => ({
          value: type,
          label: type,
        })),
        getValue: (t) => t.transactionType,
      },
      {
        id: "accountName",
        label: "Account",
        allLabel: "All accounts",
        options: accounts.map((account) => ({
          value: account,
          label: account,
        })),
        getValue: (t) => t.accountName,
      },
      {
        id: "financialYear",
        label: "Financial Year",
        allLabel: "All financial years",
        options: FINANCIAL_YEARS.map((fy) => ({ value: fy, label: fy })),
        getValue: (t) => t.financialYear,
      },
    ];
  }, []);

  const getSearchText = useMemo(
    () => (t: LedgerTransactionRecord) => [
      t.transactionId,
      t.referenceNumber,
      t.accountName,
      t.partyName,
      t.description,
      t.voucherNumber,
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
    LedgerTransactionRecord,
    LedgerFilterKey,
    LedgerTabId
  >({
    initialData: initialLedgerTransactions,
    filterConfigs,
    getSearchText,
    defaultTab: "all",
    matchTab: matchLedgerTab,
  });

  const totals = useMemo(() => {
    const receivablesRows = records.filter(
      (t) => t.transactionType === "Receivables",
    );
    const payablesRows = records.filter(
      (t) => t.transactionType === "Payables",
    );
    const incomeRows = records.filter((t) => t.transactionType === "Income");
    const expenseRows = records.filter(
      (t) => t.transactionType === "Expenses",
    );

    const netReceivables = receivablesRows.reduce(
      (sum, t) => sum + (t.debitAmount - t.creditAmount),
      0,
    );
    const netPayables = payablesRows.reduce(
      (sum, t) => sum + (t.creditAmount - t.debitAmount),
      0,
    );
    const netBalance = netReceivables - netPayables;

    return {
      totalCount: records.length,
      receivablesCount: receivablesRows.length,
      payablesCount: payablesRows.length,
      incomeCount: incomeRows.length,
      expensesCount: expenseRows.length,
      netReceivables,
      netPayables,
      netBalance,
    };
  }, [records]);

  const summaryCards: MasterSummaryCardItem[] = [
    {
      id: "total-transactions",
      label: "Total Transactions",
      value: totals.totalCount,
      description: "Entries across FY 2025-26 & FY 2026-27",
      icon: <ReceiptText size={14} />,
      iconClassName: "bg-[#EEF4FF] text-[#0B57D0]",
    },
    {
      id: "total-receivables",
      label: "Total Receivables",
      value: formatINR(totals.netReceivables),
      description: "Net open customer receivables (Dr − Cr)",
      icon: <ArrowDownLeft size={14} />,
      iconClassName: "bg-[#EDF8F1] text-[#18794E]",
    },
    {
      id: "total-payables",
      label: "Total Payables",
      value: formatINR(totals.netPayables),
      description: "Net open vendor payables (Cr − Dr)",
      icon: <ArrowUpRight size={14} />,
      iconClassName: "bg-[#FFF5E5] text-[#A16207]",
    },
    {
      id: "net-balance",
      label: "Net Balance",
      value: formatINR(totals.netBalance),
      description: "Receivables − Payables net position",
      icon: <Landmark size={14} />,
      iconClassName: "bg-[#F1F3F6] text-[#273142]",
    },
  ];

  const columns: DataTableColumn<LedgerTransactionRecord>[] = [
    {
      id: "transactionId",
      header: "Transaction ID",
      width: "120px",
      hideable: false,
      sortValue: (t) => t.transactionId,
      cell: (t) => (
        <button
          type="button"
          onClick={() => setDialogState({ mode: "transaction", record: t })}
          className="whitespace-nowrap font-mono text-[12px] font-semibold text-[#0B57D0] hover:underline"
        >
          {t.transactionId}
        </button>
      ),
    },
    {
      id: "transactionDate",
      header: "Transaction Date",
      sortValue: (t) => t.transactionDate,
      cell: (t) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#475569]">
          {formatDisplayDate(t.transactionDate)}
        </span>
      ),
    },
    {
      id: "voucherNumber",
      header: "Voucher Number",
      sortValue: (t) => t.voucherNumber,
      cell: (t) => (
        <span className="whitespace-nowrap font-mono text-[11px] text-[#475569]">
          {t.voucherNumber}
        </span>
      ),
    },
    {
      id: "referenceNumber",
      header: "Reference Number",
      sortValue: (t) => t.referenceNumber,
      cell: (t) => (
        <span className="whitespace-nowrap font-mono text-[11px] text-[#475569]">
          {t.referenceNumber}
        </span>
      ),
    },
    {
      id: "accountName",
      header: "Account Name",
      sortValue: (t) => t.accountName,
      cell: (t) => (
        <span className="whitespace-nowrap text-[12px] font-medium text-[#273142]">
          {t.accountName}
        </span>
      ),
    },
    {
      id: "partyName",
      header: "Party Name",
      sortValue: (t) => t.partyName,
      cell: (t) => (
        <span className="whitespace-nowrap text-[12px] text-[#475569]">
          {t.partyName}
        </span>
      ),
    },
    {
      id: "transactionType",
      header: "Transaction Type",
      sortValue: (t) => t.transactionType,
      cell: (t) => (
        <Badge variant={TYPE_BADGE[t.transactionType]} size="xs" dot>
          {t.transactionType}
        </Badge>
      ),
    },
    {
      id: "description",
      header: "Description",
      width: "240px",
      cell: (t) => (
        <span
          title={t.description}
          className="block max-w-[240px] truncate text-[11px] text-[#64748B]"
        >
          {t.description}
        </span>
      ),
    },
    {
      id: "debitAmount",
      header: "Debit Amount",
      align: "right",
      sortValue: (t) => t.debitAmount,
      cell: (t) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#273142]">
          {t.debitAmount > 0 ? formatINRPrecise(t.debitAmount) : "—"}
        </span>
      ),
    },
    {
      id: "creditAmount",
      header: "Credit Amount",
      align: "right",
      sortValue: (t) => t.creditAmount,
      cell: (t) => (
        <span className="whitespace-nowrap text-[12px] tabular-nums text-[#273142]">
          {t.creditAmount > 0 ? formatINRPrecise(t.creditAmount) : "—"}
        </span>
      ),
    },
    {
      id: "balance",
      header: "Balance",
      align: "right",
      sortValue: (t) => t.balance,
      cell: (t) => (
        <span className="whitespace-nowrap text-[12px] font-semibold tabular-nums text-[#273142]">
          {formatINRPrecise(t.balance)}
        </span>
      ),
    },
    {
      id: "financialYear",
      header: "Financial Year",
      sortValue: (t) => t.financialYear,
      cell: (t) => (
        <span className="whitespace-nowrap text-[11px] text-[#475569]">
          {t.financialYear}
        </span>
      ),
    },
  ];

  const activeRecord = dialogState?.record ?? null;

  const accountTransactions = useMemo(() => {
    if (!activeRecord) return [];
    return records.filter((t) => t.accountName === activeRecord.accountName);
  }, [activeRecord, records]);

  return (
    <MasterListLayout<LedgerTransactionRecord, LedgerFilterKey, LedgerTabId>
      title="Ledger Transactions"
      onExportCsv={() => {
        downloadCsv("ledger-transactions.csv", filteredRecords, CSV_COLUMNS);
        setFeedback({
          type: "info",
          message: `Exported ${filteredRecords.length} ledger transactions to CSV.`,
        });
      }}
      onRefresh={resetRecordsToInitial}
      summaryCards={summaryCards}
      tabs={[
        { id: "all", label: "All Transactions", count: totals.totalCount },
        { id: "receivables", label: "Receivables", count: totals.receivablesCount },
        { id: "payables", label: "Payables", count: totals.payablesCount },
        { id: "income", label: "Income", count: totals.incomeCount },
        { id: "expenses", label: "Expenses", count: totals.expensesCount },
      ]}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search transaction ID, reference, voucher, account, party or description"
      filterConfigs={filterConfigs}
      filterValues={filters}
      onFilterChange={setFilterValue}
      hasActiveFilters={hasActiveFilters}
      onResetFilters={resetFilters}
      columns={columns}
      data={filteredRecords}
      getRowId={(t) => t.id}
      stickyColumnId="transactionId"
      pageSize={8}
      emptyLabel="No ledger transactions match your current search or filter criteria."
      rowActions={(record) => [
        {
          id: "view-transaction",
          label: "View Transaction",
          onSelect: () => setDialogState({ mode: "transaction", record }),
        },
        {
          id: "view-account",
          label: "View Account",
          onSelect: () => setDialogState({ mode: "account", record }),
        },
        {
          id: "view-reference",
          label: "View Reference",
          onSelect: () => setDialogState({ mode: "reference", record }),
        },
      ]}
      bulkActions={[
        {
          id: "export-selected",
          label: "Export selected",
          onSelect: (selected) => {
            downloadCsv(
              "ledger-transactions-selected.csv",
              selected,
              CSV_COLUMNS,
            );
            setFeedback({
              type: "info",
              message: `Exported ${selected.length} selected ledger transactions to CSV.`,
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
          dialogState?.mode === "account"
            ? `Account Summary · ${activeRecord?.accountName ?? ""}`
            : dialogState?.mode === "reference"
              ? `Source Reference · ${activeRecord?.referenceNumber ?? ""}`
              : `Transaction ${activeRecord?.transactionId ?? ""}`
        }
        subtitle={
          activeRecord
            ? `${activeRecord.voucherNumber} · ${formatDisplayDate(activeRecord.transactionDate)} · ${activeRecord.financialYear}`
            : undefined
        }
        headerBadge={
          activeRecord ? (
            <Badge variant={TYPE_BADGE[activeRecord.transactionType]} size="xs" dot>
              {activeRecord.transactionType}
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
        {dialogState?.mode === "transaction" && activeRecord && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] text-[#7A8799]">Transaction ID</dt>
                <dd className="mt-1 font-mono text-[13px] font-semibold text-[#273142]">
                  {activeRecord.transactionId}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Transaction Date</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {formatDisplayDate(activeRecord.transactionDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Voucher Number</dt>
                <dd className="mt-1 font-mono text-[13px] text-[#273142]">
                  {activeRecord.voucherNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Reference Number</dt>
                <dd className="mt-1 font-mono text-[13px] text-[#273142]">
                  {activeRecord.referenceNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Account Name</dt>
                <dd className="mt-1 text-[13px] font-medium text-[#273142]">
                  {activeRecord.accountName}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Party Name</dt>
                <dd className="mt-1 text-[13px] text-[#273142]">
                  {activeRecord.partyName}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Debit Amount</dt>
                <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">
                  {formatINRPrecise(activeRecord.debitAmount)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Credit Amount</dt>
                <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">
                  {formatINRPrecise(activeRecord.creditAmount)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Account Balance</dt>
                <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#0B57D0]">
                  {formatINRPrecise(activeRecord.balance)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Financial Year</dt>
                <dd className="mt-1 text-[13px] text-[#475569]">
                  {activeRecord.financialYear}
                </dd>
              </div>
            </dl>
            <div className="rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-[#475569]">
                Narration / Description
              </p>
              <p className="mt-1 text-[12px] leading-5 text-[#64748B]">
                {activeRecord.description}
              </p>
            </div>
          </div>
        )}

        {dialogState?.mode === "account" && activeRecord && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                <p className="text-[10px] text-[#7A8799]">Total Debit</p>
                <p className="mt-1 text-[14px] font-semibold tabular-nums text-[#273142]">
                  {formatINRPrecise(
                    accountTransactions.reduce(
                      (sum, item) => sum + item.debitAmount,
                      0,
                    ),
                  )}
                </p>
              </div>
              <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                <p className="text-[10px] text-[#7A8799]">Total Credit</p>
                <p className="mt-1 text-[14px] font-semibold tabular-nums text-[#273142]">
                  {formatINRPrecise(
                    accountTransactions.reduce(
                      (sum, item) => sum + item.creditAmount,
                      0,
                    ),
                  )}
                </p>
              </div>
              <div className="rounded-lg border border-[#E8EDF3] bg-[#FAFBFC] p-3">
                <p className="text-[10px] text-[#7A8799]">Latest Balance</p>
                <p className="mt-1 text-[14px] font-semibold tabular-nums text-[#0B57D0]">
                  {formatINRPrecise(accountTransactions[0]?.balance ?? 0)}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#E8EDF3]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E9EDF2] bg-[#FAFBFC] text-[10px] font-semibold uppercase text-[#7A8799]">
                    <th className="px-3 py-2">Date</th>
                    <th className="px-3 py-2">Voucher</th>
                    <th className="px-3 py-2 text-right">Debit</th>
                    <th className="px-3 py-2 text-right">Credit</th>
                    <th className="px-3 py-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {accountTransactions.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EEF1F5] last:border-0"
                    >
                      <td className="px-3 py-2 text-[11px] tabular-nums text-[#475569]">
                        {formatDisplayDate(item.transactionDate)}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] text-[#273142]">
                        {item.voucherNumber}
                      </td>
                      <td className="px-3 py-2 text-right text-[11px] tabular-nums text-[#475569]">
                        {item.debitAmount > 0
                          ? formatINRPrecise(item.debitAmount)
                          : "—"}
                      </td>
                      <td className="px-3 py-2 text-right text-[11px] tabular-nums text-[#475569]">
                        {item.creditAmount > 0
                          ? formatINRPrecise(item.creditAmount)
                          : "—"}
                      </td>
                      <td className="px-3 py-2 text-right text-[11px] font-semibold tabular-nums text-[#273142]">
                        {formatINRPrecise(item.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {dialogState?.mode === "reference" && activeRecord && (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] text-[#7A8799]">
                  Reference Document
                </dt>
                <dd className="mt-1 font-mono text-[13px] font-semibold text-[#273142]">
                  {activeRecord.referenceNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Voucher Number</dt>
                <dd className="mt-1 font-mono text-[13px] text-[#273142]">
                  {activeRecord.voucherNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Counterparty</dt>
                <dd className="mt-1 text-[13px] font-medium text-[#273142]">
                  {activeRecord.partyName}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#7A8799]">Posting Amount</dt>
                <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#273142]">
                  {formatINRPrecise(
                    activeRecord.debitAmount > 0
                      ? activeRecord.debitAmount
                      : activeRecord.creditAmount,
                  )}
                </dd>
              </div>
            </dl>
            <div className="rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] p-3 text-[11px] leading-5 text-[#64748B]">
              Linked mock source document ({activeRecord.referenceNumber}) posted
              to <span className="font-medium text-[#273142]">{activeRecord.accountName}</span>{" "}
              for {activeRecord.financialYear}. Full voucher drill-down will
              link to backend accounting endpoints when integrated.
            </div>
          </div>
        )}
      </MasterRecordDialog>
    </MasterListLayout>
  );
}
