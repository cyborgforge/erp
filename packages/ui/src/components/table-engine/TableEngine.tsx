"use client";

import { useMemo, useState } from "react";
import { DataTable } from "../DataTable";
import type { DataTableColumn } from "./types";
import { Button } from "../Button";
import { Separator } from "../Separator";

export interface TableEngineProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowId: (row: T) => string;
  loading?: boolean;
  emptyLabel?: string;
  className?: string;
  error?: string;
  pageSize?: number;
  onSelectionChange?: (ids: Set<string>) => void;
  selectedIds?: Set<string>;
  visibleColumnIds?: Set<string>;
  onVisibleColumnIdsChange?: (ids: Set<string>) => void;
  pagination?: boolean;
  stickyColumnId?: string;
  showColumnToggle?: boolean;
  rowActions?: (row: T) => { id: string; label: string; onSelect: (row: T) => void; disabled?: boolean }[];
  bulkActions?: { id: string; label: string; onSelect: (rows: T[]) => void; disabled?: boolean }[];
  renderExpandedContent?: (row: T) => React.ReactNode;
}

export function TableEngine<T>({
  pageSize = 25,
  pagination = true,
  showColumnToggle = true,
  visibleColumnIds: controlledVisibleColumnIds,
  onVisibleColumnIdsChange,
  ...props
}: TableEngineProps<T>) {
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<{ columnId: string; direction: "asc" | "desc" }>();
  const [internalVisibleColumnIds, setInternalVisibleColumnIds] = useState<Set<string>>(() => new Set(props.columns.map((column) => column.id)));
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => props.selectedIds ?? new Set());
  const visibleColumnIds = controlledVisibleColumnIds ?? internalVisibleColumnIds;
  const updateVisibleColumnIds = (next: Set<string>) => {
    setInternalVisibleColumnIds(next);
    onVisibleColumnIdsChange?.(next);
  };
  const sortedData = useMemo(() => {
    if (!sort) return props.data;
    const column = props.columns.find((item) => item.id === sort.columnId);
    const sortValue = column?.sortValue;
    if (!sortValue) return props.data;
    return [...props.data].sort((a, b) => {
      const left = sortValue(a); const right = sortValue(b);
      const result = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right));
      return sort.direction === "asc" ? result : -result;
    });
  }, [props.data, props.columns, sort]);
  const pageCount = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const pageIndex = Math.min(page, pageCount - 1);
  const rows = pagination ? sortedData.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize) : sortedData;
  const selectedRows = props.data.filter((row) => selectedIds.has(props.getRowId(row)));
  const hideableColumns = props.columns.filter((column) => column.hideable !== false);
  return <div>
    {showColumnToggle && hideableColumns.length > 0 && <div className="flex flex-wrap items-center justify-end gap-2 border-b border-[#EEF1F5] px-4 py-3 text-[#334155]">
      <details className="relative"><summary className="flex h-[28px] cursor-pointer list-none items-center rounded-[5px] border border-[#E1E5EB] bg-white px-2 text-[9px] text-[#475569] hover:bg-[#F5F7FA]">Columns <span aria-hidden="true" className="ml-1 text-[#64748B]">âŒ„</span></summary><div className="absolute right-0 z-20 mt-1.5 min-w-44 rounded-lg border border-[#E1E5EB] bg-white p-2 text-[#334155] shadow-xl">{hideableColumns.map((column) => <label key={column.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[12px] text-[#334155] hover:bg-[#F8FAFC]"><input className="accent-[#0B57D0]" type="checkbox" checked={visibleColumnIds.has(column.id)} onChange={(event) => { const next = new Set(visibleColumnIds); if (event.target.checked) next.add(column.id); else next.delete(column.id); updateVisibleColumnIds(next); }} />{column.header}</label>)}</div></details>
    </div>}
    {selectedIds.size > 0 && <div role="toolbar" aria-label="Selected row actions" className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF1F5] bg-[#F8FAFC] px-4 py-2.5">
      <span className="text-[11px] font-medium text-[#475569]">{selectedRows.length} selected</span>
      <div className="flex flex-wrap items-center gap-2">
        {props.bulkActions?.map((action) => <Button key={action.id} type="button" variant="outline" size="xs" height={28} paddingX={8} label={action.label} disabled={action.disabled || selectedRows.length === 0} onClick={() => action.onSelect(selectedRows)} />)}
        <Button type="button" variant="text" size="xs" height={28} paddingX={8} label="Clear selection" onClick={() => setSelectedIds(new Set())} />
      </div>
    </div>}
    <DataTable {...props} data={rows} selectedIds={selectedIds} onSelectionChange={setSelectedIds} rowActions={props.rowActions} visibleColumnIds={visibleColumnIds} sort={sort} onSortChange={(next) => { setSort(next); setPage(0); }} renderExpandedContent={props.renderExpandedContent} />
    {pagination && <><Separator /><div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"><p className="text-[11px] text-[#7A8799]">{sortedData.length === 0 ? "Showing 0 records" : `Showing ${pageIndex * pageSize + 1}â€“${Math.min((pageIndex + 1) * pageSize, sortedData.length)} of ${sortedData.length} records`}</p><div className="flex items-center gap-3"><span className="text-[11px] text-[#7A8799]">Page {pageIndex + 1} of {pageCount}</span><div className="flex items-center gap-1"><Button variant="outline" size="xs" height={25} paddingX={7} label="Previous" disabled={pageIndex === 0} onClick={() => setPage((value) => Math.max(0, Math.min(value, pageCount - 1) - 1))} className="text-[8px]" /><Button variant="outline" size="xs" height={25} paddingX={7} label="Next" disabled={pageIndex + 1 >= pageCount} onClick={() => setPage((value) => Math.min(pageCount - 1, Math.min(value, pageCount - 1) + 1))} className="text-[8px]" /></div></div></div></>}
  </div>;
}

export default TableEngine;

