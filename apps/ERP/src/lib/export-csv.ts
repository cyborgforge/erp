export interface CsvColumn<T> {
  header: string;
  value: (row: T) => string | number;
}

export function downloadCsv<T>(
  filename: string,
  rows: readonly T[],
  columns: readonly CsvColumn<T>[],
): void {
  const headerLine = columns.map((column) => column.header);
  const dataLines = rows.map((row) =>
    columns.map((column) => column.value(row)),
  );

  const csvContent = [headerLine, ...dataLines]
    .map((line) =>
      line
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(","),
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF", csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
