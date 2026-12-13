"use client";

import { useId, useRef, useState } from "react";
import { cn } from "../lib/utils";
import { TableBody } from "./table-engine/components/TableBody";
import { TableHeader } from "./table-engine/components/TableHeader";
import { TableScrollbar } from "./table-engine/components/TableScrollbar";
import type { DataTableProps } from "./table-engine/types";
export type { DataTableColumn, DataTableProps } from "./table-engine/types";

export function DataTable<T>({ columns, data, getRowId, loading = false, emptyLabel = "No records found", className, error, selectedIds = new Set<string>(), onSelectionChange, visibleColumnIds, stickyColumnId, sort, onSortChange, rowActions, renderExpandedContent }: DataTableProps<T>) {
  const scrollRegionId = useId();
  const scrollRegionRef = useRef<HTMLDivElement>(null);
  const visibleColumns = columns.filter((column) => !visibleColumnIds || visibleColumnIds.has(column.id));
  const selectable = Boolean(onSelectionChange);
  const allRowsSelected = data.length > 0 && data.every((row) => selectedIds.has(getRowId(row)));
  const [expandedRowIds, setExpandedRowIds] = useState<Set<string>>(() => new Set());
  const toggleExpanded = (id: string) => setExpandedRowIds((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const toggleAll = () => onSelectionChange?.(allRowsSelected
    ? new Set([...selectedIds].filter((id) => !data.some((row) => getRowId(row) === id)))
    : new Set([...selectedIds, ...data.map(getRowId)]));

  return <>
    <div ref={scrollRegionRef} id={scrollRegionId} className={cn("w-full overflow-x-auto overscroll-x-contain text-[#273142] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}>
      <table className="w-full min-w-max border-collapse text-left">
        <TableHeader columns={visibleColumns} selectable={selectable} expandable={Boolean(renderExpandedContent)} rowActions={rowActions} stickyColumnId={stickyColumnId} sort={sort} onSortChange={onSortChange} allRowsSelected={allRowsSelected} onToggleAll={toggleAll} />
        <TableBody data={data} columns={visibleColumns} getRowId={getRowId} loading={loading} error={error} emptyLabel={emptyLabel} selectable={selectable} selectedIds={selectedIds} onSelectionChange={onSelectionChange} stickyColumnId={stickyColumnId} rowActions={rowActions} renderExpandedContent={renderExpandedContent} expandedRowIds={expandedRowIds} onToggleExpanded={toggleExpanded} />
      </table>
    </div>
    <TableScrollbar controlsId={scrollRegionId} scrollRegionRef={scrollRegionRef} />
  </>;
}

export default DataTable;
