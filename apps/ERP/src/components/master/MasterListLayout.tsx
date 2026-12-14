"use client";

import { useState, type ReactNode } from "react";
import { CheckCircle2, Info, RotateCcw, X } from "lucide-react";
import { Button } from "@erp/ui/components/Button";
import { Card } from "@erp/ui/components/Card";
import type { DataTableColumn } from "@erp/ui/components/DataTable";
import { FilterEngine } from "@erp/ui/components/filter-engine/FilterEngine";
import { PopoverPanel } from "@erp/ui/components/PopoverPanel";
import { ActionDropdown } from "@erp/ui/components/table-engine/ActionDropdown";
import {
  TableEngine,
  type TableEngineProps,
} from "@erp/ui/components/table-engine/TableEngine";
import type { FeedbackNotice } from "@/hooks/useMasterListState";
import type {
  MasterFilterConfig,
  MasterSummaryCardItem,
  MasterTabId,
  MasterTabOption,
} from "@/types/master";

export interface MasterListLayoutProps<
  T extends { id: string },
  FilterKey extends string,
  TabId extends string = MasterTabId,
> {
  title: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  onExportCsv: () => void;
  onRefresh: () => void;
  summaryCards: MasterSummaryCardItem[];
  tabs: MasterTabOption<TabId>[];
  activeTab: TabId;
  onTabChange: (tabId: TabId) => void;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  filterConfigs: MasterFilterConfig<T, FilterKey>[];
  filterValues: Record<FilterKey, string>;
  onFilterChange: (key: FilterKey, value: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  columns: DataTableColumn<T>[];
  data: T[];
  getRowId: (row: T) => string;
  stickyColumnId: string;
  pageSize?: number;
  emptyLabel: string;
  rowActions: NonNullable<TableEngineProps<T>["rowActions"]>;
  bulkActions?: {
    id: string;
    label: string;
    onSelect: (rows: T[]) => void;
    disabled?: boolean;
  }[];
  feedback: FeedbackNotice | null;
  onDismissFeedback: () => void;
  children?: ReactNode;
}

export function MasterListLayout<
  T extends { id: string },
  FilterKey extends string,
  TabId extends string = MasterTabId,
>({
  title,
  primaryActionLabel,
  onPrimaryAction,
  onExportCsv,
  onRefresh,
  summaryCards,
  tabs,
  activeTab,
  onTabChange,
  search,
  onSearchChange,
  searchPlaceholder,
  filterConfigs,
  filterValues,
  onFilterChange,
  hasActiveFilters,
  onResetFilters,
  columns,
  data,
  getRowId,
  stickyColumnId,
  pageSize = 8,
  emptyLabel,
  rowActions,
  bulkActions,
  feedback,
  onDismissFeedback,
  children,
}: MasterListLayoutProps<T, FilterKey, TabId>) {
  const [visibleColumnIds, setVisibleColumnIds] = useState<Set<string>>(
    () => new Set(columns.map((column) => column.id)),
  );
  const [moreOpen, setMoreOpen] = useState(false);
  const [columnSettingsOpen, setColumnSettingsOpen] = useState(false);

  const visibleColumnsCount = columns.filter((column) =>
    visibleColumnIds.has(column.id),
  ).length;

  const activeDropdownEntries = filterConfigs
    .map((config) => ({
      config,
      value: filterValues[config.id] ?? "all",
    }))
    .filter((entry) => entry.value !== "all");

  const moreMenu = (
    <PopoverPanel
      open={moreOpen}
      onOpenChange={(open) => {
        setMoreOpen(open);
        if (!open) setColumnSettingsOpen(false);
      }}
      trigger={
        <Button
          type="button"
          variant="outline"
          size="xs"
          height={28}
          paddingX={8}
          gap={5}
          iconSize={12}
          label="More"
          rightIcon={
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="text-[#64748B]"
            >
              <path
                d="m4 6 4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
          className="text-[9px]"
        />
      }
      width={250}
      padding={8}
      align="end"
    >
      {columnSettingsOpen ? (
        <div>
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#E9EDF2] pb-2">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="text"
                size="xs"
                label="Back"
                onClick={() => setColumnSettingsOpen(false)}
              />
              <span className="text-[12px] font-semibold text-[#273142]">
                Column settings
              </span>
            </div>
            <Button
              type="button"
              variant="text"
              size="xs"
              label="Show all"
              onClick={() =>
                setVisibleColumnIds(new Set(columns.map((column) => column.id)))
              }
            />
          </div>
          <div
            role="group"
            aria-label={`Visible ${title} columns`}
            className="max-h-64 space-y-1 overflow-y-auto"
          >
            {columns
              .filter((column) => column.hideable !== false)
              .map((column) => (
                <label
                  key={column.id}
                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[11px] text-[#475569] hover:bg-[#F8FAFC]"
                >
                  <input
                    type="checkbox"
                    checked={visibleColumnIds.has(column.id)}
                    onChange={(event) =>
                      setVisibleColumnIds((current) => {
                        const next = new Set(current);
                        if (event.target.checked) {
                          next.add(column.id);
                        } else if (visibleColumnsCount > 1) {
                          next.delete(column.id);
                        }
                        return next;
                      })
                    }
                    className="accent-[#0B57D0]"
                  />
                  {column.header}
                </label>
              ))}
          </div>
        </div>
      ) : (
        <div role="menu" className="space-y-1">
          <Button
            type="button"
            role="menuitem"
            variant="ghost"
            size="sm"
            fullWidth
            label="Column settings"
            onClick={() => setColumnSettingsOpen(true)}
            className="justify-start text-left text-[12px]"
          />
          <Button
            type="button"
            role="menuitem"
            variant="ghost"
            size="sm"
            fullWidth
            label="Export filtered CSV"
            onClick={() => {
              setMoreOpen(false);
              onExportCsv();
            }}
            className="justify-start text-left text-[12px]"
          />
          <Button
            type="button"
            role="menuitem"
            variant="ghost"
            size="sm"
            fullWidth
            disabled={!hasActiveFilters}
            label="Reset all filters"
            onClick={() => {
              setMoreOpen(false);
              onResetFilters();
            }}
            className="justify-start text-left text-[12px]"
          />
        </div>
      )}
    </PopoverPanel>
  );

  return (
    <div className="min-w-0 space-y-3 text-[#273142]">
      {/* Page Title & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[18px] font-semibold text-[#273142]">{title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <ActionDropdown
              label="Export"
              actions={[
                { id: "csv", label: "Export CSV", onSelect: onExportCsv },
                { id: "print", label: "Print", onSelect: () => window.print() },
              ]}
            />
            <Button
              type="button"
              variant="outline"
              size="xs"
              label="Refresh"
              onClick={onRefresh}
            />
            {moreMenu}
          </div>
          {primaryActionLabel && onPrimaryAction && (
            <Button
              type="button"
              variant="primary"
              size="xs"
              label={primaryActionLabel}
              onClick={onPrimaryAction}
            />
          )}
        </div>
      </div>

      {/* Action Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-[11px] ${
            feedback.type === "success"
              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
              : "border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 size={14} className="shrink-0" />
            ) : (
              <Info size={14} className="shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={onDismissFeedback}
            aria-label="Dismiss notification"
            className="rounded p-0.5 hover:bg-black/5"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <section
        aria-label={`${title} summary`}
        className={
          summaryCards.length === 5
            ? "grid w-full grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5"
            : "grid w-full grid-cols-2 gap-2 xl:grid-cols-4"
        }
      >
        {summaryCards.map((card) => (
          <div
            key={card.id}
            className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-[10px] text-[#7A8799]">{card.label}</p>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] ${
                  card.iconClassName ?? "bg-[#EEF4FF] text-[#0B57D0]"
                }`}
                aria-hidden="true"
              >
                {card.icon}
              </span>
            </div>
            <p className="mt-1 text-[16px] font-semibold tabular-nums text-[#273142]">
              {card.value}
            </p>
            {card.description && (
              <p className="mt-0.5 truncate text-[10px] text-[#8993A4]">
                {card.description}
              </p>
            )}
          </div>
        ))}
      </section>

      {/* Search & Dropdown Filters */}
      <div className="rounded-[8px] border border-[#E3E8EF] bg-white">
        <FilterEngine
          search={search}
          onSearchChange={onSearchChange}
          searchPlaceholder={searchPlaceholder}
          className="border-b-0"
          actions={
            <>
              {filterConfigs.slice(0, 3).map((config) => {
                const selectedValue = filterValues[config.id] ?? "all";
                const selectedOption = config.options.find(
                  (option) => option.value === selectedValue,
                );
                return (
                  <ActionDropdown
                    key={config.id}
                    label={
                      selectedValue === "all"
                        ? config.label
                        : (selectedOption?.label ?? selectedValue)
                    }
                    actions={[
                      {
                        id: "all",
                        label: config.allLabel,
                        onSelect: () => onFilterChange(config.id, "all"),
                      },
                      ...config.options.map((option) => ({
                        id: option.value,
                        label: option.label,
                        onSelect: () =>
                          onFilterChange(config.id, option.value),
                      })),
                    ]}
                  />
                );
              })}
              <Button
                type="button"
                variant="outline"
                size="xs"
                height={28}
                paddingX={8}
                gap={5}
                iconSize={12}
                disabled={!hasActiveFilters}
                leftIcon={<RotateCcw size={12} />}
                label="Clear"
                onClick={onResetFilters}
                className="text-[9px]"
              />
            </>
          }
        />

        {(activeDropdownEntries.length > 0 || search.trim().length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#EEF1F5] px-3 py-2">
            {search.trim().length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[10px] font-medium text-[#0B57D0] hover:bg-[#DFEAFE]"
              >
                Search: &ldquo;{search.trim()}&rdquo; ×
              </button>
            )}
            {activeDropdownEntries.map(({ config, value }) => (
              <button
                key={config.id}
                type="button"
                onClick={() => onFilterChange(config.id, "all")}
                className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[10px] font-medium text-[#0B57D0] hover:bg-[#DFEAFE]"
              >
                {config.label}: {value} ×
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Status Tabs & Data Table */}
      <Card className="min-w-0 overflow-hidden rounded-[8px] border border-[#E3E8EF] bg-white shadow-sm">
        <div className="flex min-w-0 items-center justify-between gap-2 border-b border-[#EEF1F5] px-3 pt-2">
          <div
            role="tablist"
            aria-label={`${title} status tabs`}
            className="flex min-w-0 gap-1 overflow-x-auto"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onTabChange(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    isActive
                      ? "border-[#0B57D0] text-[#0B57D0]"
                      : "border-transparent text-[#64748B] hover:text-[#273142]"
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums ${
                        isActive
                          ? "bg-[#EEF4FF] text-[#0B57D0]"
                          : "bg-[#F1F3F6] text-[#64748B]"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <TableEngine
          columns={columns}
          data={data}
          getRowId={getRowId}
          stickyColumnId={stickyColumnId}
          showColumnToggle={false}
          visibleColumnIds={visibleColumnIds}
          onVisibleColumnIdsChange={setVisibleColumnIds}
          pageSize={pageSize}
          rowActions={rowActions}
          bulkActions={bulkActions}
          emptyLabel={emptyLabel}
        />
      </Card>

      {children}
    </div>
  );
}
