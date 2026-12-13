import { cn } from "../../../lib/utils";
import type { DataTableColumn, TableRowAction, TableSort } from "../types";

const alignment = { left: "text-left", center: "text-center", right: "text-right" };

export function TableHeader<T>({ columns, selectable, expandable = false, rowActions, stickyColumnId, sort, onSortChange, allRowsSelected, onToggleAll }: {
  columns: DataTableColumn<T>[];
  selectable: boolean;
  expandable?: boolean;
  rowActions?: (row: T) => TableRowAction<T>[];
  stickyColumnId?: string;
  sort?: TableSort;
  onSortChange?: (sort: TableSort | undefined) => void;
  allRowsSelected: boolean;
  onToggleAll: () => void;
}) {
  return <thead><tr className="border-y border-[#E9EDF2] bg-[#FAFBFC]">
    {selectable && <th className={cn("sticky left-0 z-30 w-10 bg-[#FAFBFC] px-3", !columns.some((column) => column.id === stickyColumnId) && "shadow-[1px_0_2px_rgba(15,23,42,0.08)]")}><input className="size-4 accent-[#0B57D0]" type="checkbox" aria-label="Select all visible rows" checked={allRowsSelected} onChange={onToggleAll} /></th>}
    {expandable && <th scope="col" className="w-9 px-2" aria-label="Expand row details" />}
    {columns.map((column) => <th key={column.id} scope="col" style={{ width: column.width }} className={cn("whitespace-nowrap px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.04em] text-[#8993A4]", alignment[column.align ?? "left"], column.id === stickyColumnId && cn("sticky z-20 bg-[#FAFBFC] shadow-[1px_0_2px_rgba(15,23,42,0.08)]", selectable && expandable ? "left-[76px]" : selectable ? "left-10" : expandable ? "left-9" : "left-0"), column.className)}>
      {column.sortValue ? <button type="button" aria-label={`Sort by ${typeof column.header === "string" ? column.header : column.id}`} onClick={() => onSortChange?.({ columnId: column.id, direction: sort?.columnId === column.id && sort.direction === "asc" ? "desc" : "asc" })} className="inline-flex items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0B57D0]">{column.header}{sort?.columnId === column.id ? (sort.direction === "asc" ? "↑" : "↓") : "↕"}</button> : column.header}
    </th>)}
    {rowActions && <th scope="col" className="sticky right-0 z-30 w-12 border-l border-[#E9EDF2] bg-[#FAFBFC] px-3 text-right text-[9px] font-semibold uppercase text-[#8993A4] shadow-[-1px_0_2px_rgba(15,23,42,0.08)]">Actions</th>}
  </tr></thead>;
}
