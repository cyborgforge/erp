import type { ReactNode } from "react";
import { TableRow } from "./TableRow";
import type { DataTableColumn, TableRowAction } from "../types";

export function TableBody<T>({ data, columns, getRowId, loading, error, emptyLabel, selectable, selectedIds, onSelectionChange, stickyColumnId, rowActions, renderExpandedContent, expandedRowIds, onToggleExpanded }: {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  loading: boolean;
  error?: string;
  emptyLabel: string;
  selectable: boolean;
  selectedIds: Set<string>;
  onSelectionChange?: (ids: Set<string>) => void;
  stickyColumnId?: string;
  rowActions?: (row: T) => TableRowAction<T>[];
  renderExpandedContent?: (row: T) => ReactNode;
  expandedRowIds: Set<string>;
  onToggleExpanded?: (id: string) => void;
}) {
  const colSpan = columns.length + Number(selectable) + Number(Boolean(rowActions)) + Number(Boolean(renderExpandedContent));
  const message = loading ? "Loading records…" : error || (data.length === 0 ? emptyLabel : undefined);
  if (message) return <tbody><tr><td colSpan={colSpan} className={`px-3 py-8 text-center text-[11px] ${error && !loading ? "text-red-600" : "text-[#8993A4]"}`}>{message}</td></tr></tbody>;
  return <tbody>{data.map((row) => {
    const id = getRowId(row);
    return <TableRow key={id} row={row} columns={columns} getRowId={getRowId} selectable={selectable} selected={selectedIds.has(id)} onSelectedChange={(selected) => {
      const next = new Set(selectedIds);
      if (selected) next.add(id); else next.delete(id);
      onSelectionChange?.(next);
    }} stickyColumnId={stickyColumnId} rowActions={rowActions} expanded={Boolean(renderExpandedContent && expandedRowIds.has(id))} onToggleExpanded={renderExpandedContent ? () => onToggleExpanded?.(id) : undefined} expandedContent={expandedRowIds.has(id) ? renderExpandedContent?.(row) : undefined} />;
  })}</tbody>;
}
