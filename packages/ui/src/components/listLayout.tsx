"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Card } from "./Card";
import type { DataTableColumn } from "./DataTable";
import { cn } from "../lib/utils";
import { evaluateFilterGroup, FilterEngine, type FilterCondition, type FilterControl, type FilterGroup } from "./filter-engine/FilterEngine";
import { HierarchicalList } from "./hierarchy-engine/HierarchicalList";
import { TableEngine } from "./table-engine/TableEngine";
import { ActionDropdown } from "./table-engine/ActionDropdown";

export type ListType = "standard" | "drilldown" | "hierarchical";

export interface ListLayoutFilter<T> extends FilterControl {
  getValue: (row: T) => string | number | null | undefined;
}

export interface ListLayoutBaseProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  searchFields: (keyof T)[];
  searchPlaceholder?: string;
  filters?: ListLayoutFilter<T>[];
  inlineFilterIds?: readonly string[];
  filterValues?: Record<string, string>;
  onFilterValuesChange?: (values: Record<string, string>) => void;
  loading?: boolean;
  error?: string;
  emptyLabel?: string;
  className?: string;
  title?: ReactNode;
  pageActions?: ReactNode;
  primaryCTA?: ReactNode;
  header?: ReactNode;
  summary?: ReactNode;
  filterActions?: ReactNode;
  periodPicker?: ReactNode;
  pageMenu?: ReactNode;
  ctaActions?: ReactNode;
  viewFilters?: ReactNode;
  views?: { id: string; label: string; conditions: FilterCondition[] }[];
  filterFields?: { id: string; label: string; type?: "text" | "number" | "date" }[];
  initialConditions?: FilterCondition[];
  serverSide?: boolean;
  onQueryChange?: (query: { search: string; conditions: FilterCondition[]; page: number }) => void;
  pageSize?: number;
  pagination?: boolean;
  stickyColumnId?: string;
  showColumnToggle?: boolean;
  visibleColumnIds?: Set<string>;
  onVisibleColumnIdsChange?: (ids: Set<string>) => void;
  rowActions?: (row: T) => { id: string; label: string; onSelect: (row: T) => void; disabled?: boolean }[];
  bulkActions?: { id: string; label: string; onSelect: (rows: T[]) => void; disabled?: boolean }[];
}

export type ListLayoutProps<T> = ListLayoutBaseProps<T> & (
  | { listType?: "standard"; renderExpandedContent?: never; getChildren?: never }
  | { listType: "drilldown"; renderExpandedContent: (row: T) => ReactNode; getChildren?: never }
  | { listType: "hierarchical"; getChildren: (row: T) => readonly T[] | null | undefined; renderExpandedContent?: never }
);

export function ListLayout<T>({
  data,
  listType = "standard",
  columns,
  getRowId,
  searchFields,
  searchPlaceholder,
  filters = [],
  inlineFilterIds = [],
  filterValues: controlledFilterValues,
  onFilterValuesChange,
  loading = false,
  error,
  emptyLabel = "No records found",
  className,
  title,
  pageActions,
  primaryCTA,
  header,
  summary,
  filterActions,
  periodPicker,
  pageMenu,
  ctaActions,
  viewFilters,
  views = [],
  filterFields = [],
  initialConditions = [],
  serverSide = false,
  onQueryChange,
  pageSize,
  pagination,
  stickyColumnId,
  showColumnToggle = true,
  visibleColumnIds,
  onVisibleColumnIdsChange,
  rowActions,
  bulkActions,
  renderExpandedContent,
  getChildren,
}: ListLayoutProps<T>) {
  const [search, setSearch] = useState("");
  const [internalFilterValues, setInternalFilterValues] = useState<Record<string, string>>({});
  const filterValues = controlledFilterValues ?? internalFilterValues;
  const setFilterValues = (update: Record<string, string> | ((current: Record<string, string>) => Record<string, string>)) => {
    const next = typeof update === "function" ? update(filterValues) : update;
    setInternalFilterValues(next);
    onFilterValuesChange?.(next);
  };
  const [conditions, setConditions] = useState<FilterCondition[]>(initialConditions);
  const [activeView, setActiveView] = useState<string>();
  const inlineFilterIdSet = useMemo(() => new Set(inlineFilterIds), [inlineFilterIds]);
  const inlineFilters = filters.filter((filter) => inlineFilterIdSet.has(filter.id));
  const popoverFilters = filters.filter((filter) => !inlineFilterIdSet.has(filter.id));
  const group: FilterGroup = useMemo(() => ({ conjunction: "and", conditions: [
    ...Object.entries(filterValues).filter(([, value]) => value !== "").map(([field, value]) => ({ id: `quick-${field}`, field, operator: "equals" as const, value })),
    ...conditions,
  ], groups: search.trim() ? [{ conjunction: "or", conditions: searchFields.map((field) => ({ id: `search-${String(field)}`, field: String(field), operator: "contains" as const, value: search.trim() })) }] : [] }), [filterValues, conditions, search, searchFields]);

  const matchesRow = useMemo(() => (row: T) => evaluateFilterGroup(row, group, (item, field) => {
      const quick = filters.find((filter) => filter.id === field);
      return quick ? quick.getValue(item) : (item as Record<string, unknown>)[field];
  }), [filters, group]);
  const filterActive = !serverSide && (search.trim().length > 0 || group.conditions.length > 0);
  const visibleData = useMemo(() => {
    if (serverSide || listType === "hierarchical") return data;
    return data.filter(matchesRow);
  }, [data, listType, matchesRow, serverSide]);
  useEffect(() => { onQueryChange?.({ search, conditions: group.conditions, page: 0 }); }, [onQueryChange, search, group]);

  return (
    <div className={cn("min-w-0 space-y-3 text-[#273142]", className)}>
      {(title || pageActions || primaryCTA) && <div className="flex flex-wrap items-center justify-between gap-3">
        {title && <h1 className="text-[18px] font-semibold text-[#273142]">{title}</h1>}
        {(pageActions || primaryCTA) && <div className="flex flex-wrap items-center gap-2">
          {pageActions && <div className="flex flex-wrap items-center gap-2">{pageActions}</div>}
          {primaryCTA}
        </div>}
      </div>}
      {header}
      {summary && <div className="flex flex-wrap items-stretch gap-3 border-y border-[#EEF1F5] px-4 py-3">{summary}</div>}
      <FilterEngine
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={searchPlaceholder}
        filters={popoverFilters}
        filterValues={filterValues}
        conditions={conditions}
        onApply={(nextValues, nextConditions) => { setFilterValues(nextValues); setConditions(nextConditions); setActiveView(undefined); }}
        fields={filterFields}
        showAdvanced={filterFields.length > 0}
        actions={inlineFilters.length > 0 || filterActions || periodPicker || pageMenu || ctaActions ? <>
          {inlineFilters.map((filter) => <ActionDropdown
            key={filter.id}
            label={filter.options.find((option) => option.value === filterValues[filter.id])?.label ?? filter.label}
            actions={[
              { id: "all", label: `All ${filter.label.toLowerCase()}`, onSelect: () => setFilterValues((current) => ({ ...current, [filter.id]: "" })) },
              ...filter.options.map((option) => ({ id: option.value, label: option.label, onSelect: () => setFilterValues((current) => ({ ...current, [filter.id]: option.value })) })),
            ]}
          />)}
          {filterActions}{periodPicker}{pageMenu}{ctaActions}
        </> : undefined}
      />
      {(conditions.length > 0 || Object.values(filterValues).some(Boolean)) && <div className="flex flex-wrap gap-1.5 px-3 pb-2">{Object.entries(filterValues).filter(([, value]) => value).map(([id, value]) => <button key={id} type="button" onClick={() => setFilterValues((current) => ({ ...current, [id]: "" }))} className="rounded-full bg-[#EEF4FF] px-2 py-1 text-[10px] text-[#0B57D0]">{filters.find((filter) => filter.id === id)?.label}: {value} ×</button>)}{conditions.map((condition) => <button key={condition.id} type="button" onClick={() => setConditions((current) => current.filter((item) => item.id !== condition.id))} className="rounded-full bg-[#EEF4FF] px-2 py-1 text-[10px] text-[#0B57D0]">{filterFields.find((field) => field.id === condition.field)?.label ?? condition.field} {condition.operator} {String(condition.value)} ×</button>)}</div>}
      <Card className="min-w-0 overflow-hidden rounded-[8px] border border-[#E3E8EF] bg-white shadow-sm">
        {(views.length > 0 || viewFilters) && <div className="flex min-w-0 items-center justify-between gap-2 border-b border-[#EEF1F5] px-3 pt-2">
          {views.length > 0 ? <nav aria-label="Saved views" className="flex min-w-0 gap-1 overflow-x-auto">{views.map((view) => <button key={view.id} type="button" onClick={() => { setActiveView(view.id); setConditions(view.conditions); setFilterValues({}); }} className={cn("shrink-0 border-b-2 px-2 py-1.5 text-[11px]", activeView === view.id ? "border-[#0B57D0] text-[#0B57D0]" : "border-transparent text-[#64748B]")}>{view.label}</button>)}</nav> : <span />}
          {viewFilters && <div className="flex shrink-0 items-center gap-2">{viewFilters}</div>}
        </div>}
        {listType === "hierarchical" && getChildren ? <HierarchicalList
          columns={columns} data={visibleData} getRowId={getRowId} getChildren={getChildren} matchesRow={serverSide ? () => true : matchesRow} filterActive={filterActive}
          loading={loading} error={error} emptyLabel={emptyLabel} pageSize={pageSize} pagination={pagination}
          stickyColumnId={stickyColumnId} showColumnToggle={showColumnToggle} visibleColumnIds={visibleColumnIds}
          onVisibleColumnIdsChange={onVisibleColumnIdsChange} rowActions={rowActions} bulkActions={bulkActions}
        /> : <TableEngine
          columns={columns}
          data={visibleData}
          getRowId={getRowId}
          loading={loading}
          error={error}
          emptyLabel={emptyLabel}
          pageSize={pageSize}
          pagination={pagination}
          stickyColumnId={stickyColumnId}
          showColumnToggle={showColumnToggle}
          visibleColumnIds={visibleColumnIds}
          onVisibleColumnIdsChange={onVisibleColumnIdsChange}
          rowActions={rowActions}
          bulkActions={bulkActions}
          renderExpandedContent={listType === "drilldown" ? renderExpandedContent : undefined}
        />}
      </Card>
    </div>
  );
}

export default ListLayout;
