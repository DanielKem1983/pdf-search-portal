"use client";
import { ReactNode } from "react";

export type Column<T> = {
  key: keyof T;
  header: string;
  render?: (row: T) => ReactNode;
  rtl?: boolean;
};

interface TableProps<T extends { rawLine: string }> {
  id: string;
  columns: Column<T>[];
  rows: T[];
  highlight?: string; // global search highlight term
}

function highlightText(text: string, query: string): ReactNode {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${escapeRegExp(query)})`, "gi"));
  return parts.map((part, idx) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={idx}>{part}</mark>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default function Table<T extends { rawLine: string }>(props: TableProps<T>) {
  const { id, columns, rows, highlight } = props;
  return (
    <div className="overflow-x-auto border rounded" id={id}>
      <table className="min-w-[800px] w-full text-sm">
        <thead className="bg-gray-100">
          <tr>
            {columns.map((c) => (
              <th key={String(c.key)} className="px-2 py-2 text-left">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
              {columns.map((c) => {
                const value = (row as Record<string, unknown>)[c.key as string] as unknown;
                let content: ReactNode = (value as ReactNode) ?? null;
                if (c.render) content = c.render(row);
                else if (typeof value === "string" && highlight) content = highlightText(value, highlight);
                const dir = c.rtl ? "rtl" : undefined;
                return (
                  <td key={String(c.key)} className="px-2 py-1 align-top" dir={dir}>
                    {content}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

