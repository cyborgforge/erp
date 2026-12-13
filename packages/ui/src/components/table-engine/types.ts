import type { ReactNode } from "react";

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
  width?: string;
  className?: string;
  sortValue?: (row: T) => string | number;
  hideable?: boolean;
}

export interface TableSort {
  columnId: string;
  direction: "asc" | "desc";
}

export type TableRowAction<T> = {
  id: string;
  label: string;
  onSelect: (row: T) => void;
  disabled?: boolean;
};

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowId: (row: T) => string;
  loading?: boolean;
  emptyLabel?: string;
  className?: string;
  error?: string;
  selectedIds?: Set<string>;
  onSelectionChange?: (ids: Set<string>) => void;
  visibleColumnIds?: Set<string>;
  stickyColumnId?: string;
  sort?: TableSort;
  onSortChange?: (sort: TableSort | undefined) => void;
  rowActions?: (row: T) => TableRowAction<T>[];
  renderExpandedContent?: (row: T) => ReactNode;
}
