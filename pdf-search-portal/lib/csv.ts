import Papa, { UnparseObject } from "papaparse";

export function downloadAsCsv(rows: object[] | UnparseObject<object>, filename: string) {
  const csv = Papa.unparse(rows as UnparseObject<object>, { quotes: false, delimiter: ",", newline: "\r\n" });
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

