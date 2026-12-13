import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
import { ActionDropdown } from "../ActionDropdown";
import type { DataTableColumn, TableRowAction } from "../types";

const alignment = { left: "text-left", center: "text-center", right: "text-right" };

export function TableRow<T>({ row, columns, getRowId, selectable, selected, onSelectedChange, stickyColumnId, rowActions, expanded = false, onToggleExpanded, expandedContent }: {
  row: T;
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  selectable: boolean;
  selected: boolean;
  onSelectedChange?: (selected: boolean) => void;
  stickyColumnId?: string;
  rowActions?: (row: T) => TableRowAction<T>[];
  expanded?: boolean;
  onToggleExpanded?: () => void;
  expandedContent?: ReactNode;
}) {
  const hasStickyColumn = columns.some((column) => column.id === stickyColumnId);
  return <>
    <tr className="border-b border-[#EDF0F4] last:border-b-0">
      {selectable && <td className={cn("sticky left-0 z-20 bg-white px-3", !hasStickyColumn && "shadow-[1px_0_2px_rgba(15,23,42,0.08)]")}><input className="size-4 accent-[#0B57D0]" type="checkbox" aria-label={`Select ${getRowId(row)}`} checked={selected} onChange={(event) => onSelectedChange?.(event.target.checked)} /></td>}
      {onToggleExpanded && <td className="w-9 px-2"><button type="button" aria-label={`${expanded ? "Collapse" : "Expand"} details for ${getRowId(row)}`} aria-expanded={expanded} onClick={onToggleExpanded} className="flex size-6 items-center justify-center rounded text-[#64748B] hover:bg-[#F1F5F9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0B57D0]">{expanded ? "−" : "+"}</button></td>}
      {columns.map((column) => <td key={column.id} className={cn("px-4 py-3 align-middle", alignment[column.align ?? "left"], column.id === stickyColumnId && cn("sticky z-10 bg-white shadow-[1px_0_2px_rgba(15,23,42,0.08)]", onToggleExpanded && selectable ? "left-[76px]" : selectable ? "left-10" : onToggleExpanded ? "left-9" : "left-0"), column.className)}>{column.cell(row)}</td>)}
      {rowActions && <td className="sticky right-0 z-20 border-l border-[#EDF0F4] bg-white px-3 text-right shadow-[-1px_0_2px_rgba(15,23,42,0.08)]"><ActionDropdown ariaLabel={`More actions for ${getRowId(row)}`} label="More" iconOnly actions={rowActions(row).map((action) => ({ ...action, onSelect: () => action.onSelect(row) }))} /></td>}
    </tr>
    {expanded && <tr className="border-b border-[#EDF0F4] bg-[#FAFBFC]"><td colSpan={columns.length + Number(selectable) + 1 + Number(Boolean(rowActions))} className="px-4 py-3">{expandedContent}</td></tr>}
  </>;
}
