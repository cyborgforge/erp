"use client";

import { useMemo, useState } from "react";
import type { DataTableColumn } from "../table-engine/types";
import { TableEngine } from "../table-engine/TableEngine";
import type { TableEngineProps } from "../table-engine/TableEngine";

interface HierarchyMeta {
  depth: number;
  hasChildren: boolean;
}

interface VisibleNode<T> {
  row: T;
  id: string;
  children: VisibleNode<T>[];
}

function HierarchyCell<T>({ row, column, depth, hasChildren, expanded, onToggle, rowId }: {
  row: T;
  column: DataTableColumn<T>;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  onToggle: () => void;
  rowId: string;
}) {
  return <div className="flex min-w-0 items-center" style={{ paddingLeft: depth * 20 }}>
    {hasChildren ? <button type="button" aria-label={`${expanded ? "Collapse" : "Expand"} children for ${rowId}`} aria-expanded={expanded} onClick={onToggle} className="mr-1 flex size-6 shrink-0 items-center justify-center rounded text-[#64748B] hover:bg-[#F1F5F9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0B57D0]">{expanded ? "−" : "+"}</button> : <span aria-hidden="true" className="mr-1 size-6 shrink-0" />}
    {column.cell(row)}
  </div>;
}

export interface HierarchicalListProps<T> extends Omit<TableEngineProps<T>, "columns" | "data" | "getRowId"> {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowId: (row: T) => string;
  getChildren: (row: T) => readonly T[] | null | undefined;
  matchesRow: (row: T) => boolean;
  filterActive: boolean;
}

export function HierarchicalList<T>({ columns, data, getRowId, getChildren, matchesRow, filterActive, ...tableProps }: HierarchicalListProps<T>) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const { rows, metadata } = useMemo(() => {
    const visited = new Set<string>();
    const buildVisibleTree = (items: readonly T[], ancestry: Set<string>): VisibleNode<T>[] => {
      const nodes: VisibleNode<T>[] = [];
      for (const row of items) {
        const id = getRowId(row);
        if (ancestry.has(id) || visited.has(id)) continue;
        visited.add(id);
        const nextAncestry = new Set(ancestry);
        nextAncestry.add(id);
        const children = buildVisibleTree(getChildren(row) ?? [], nextAncestry);
        if (!filterActive || matchesRow(row)) nodes.push({ row, id, children });
        else nodes.push(...children);
      }
      return nodes;
    };
    const tree = buildVisibleTree(data, new Set());
    const rows: T[] = [];
    const metadata = new Map<string, HierarchyMeta>();
    const appendExpanded = (nodes: VisibleNode<T>[], depth: number) => {
      for (const node of nodes) {
        metadata.set(node.id, { depth, hasChildren: node.children.length > 0 });
        rows.push(node.row);
        if (node.children.length > 0 && (filterActive || expandedIds.has(node.id))) appendExpanded(node.children, depth + 1);
      }
    };
    appendExpanded(tree, 0);
    return { rows, metadata };
  }, [data, expandedIds, filterActive, getChildren, getRowId, matchesRow]);

  const toggle = (id: string) => setExpandedIds((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  // DataTable cell callbacks return renderable content; they are not React component definitions.
  // eslint-disable-next-line react/display-name
  const renderCell = (column: DataTableColumn<T>) => (row: T) => {
    const id = getRowId(row);
    const item = metadata.get(id) ?? { depth: 0, hasChildren: false };
    return <HierarchyCell row={row} column={column} depth={item.depth} hasChildren={item.hasChildren && !filterActive} expanded={expandedIds.has(id)} onToggle={() => toggle(id)} rowId={id} />;
  };
  const hierarchyColumns = columns.length > 0
    ? columns.map((column, index) => ({ ...column, sortValue: undefined, ...(index === 0 ? { hideable: false, cell: renderCell(column) } : {}) }))
    : [{ id: "hierarchy", header: "", hideable: false, cell: renderCell({ id: "hierarchy", header: "", cell: () => null }) }];

  return <TableEngine {...tableProps} columns={hierarchyColumns} data={rows} getRowId={getRowId} />;
}
