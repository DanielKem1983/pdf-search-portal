"use client";
import { useMemo } from "react";

export type AmountFilterOp = "=" | ">=" | "<=";

interface AmountFilterState {
  op: AmountFilterOp;
  value: string;
}

interface FiltersProps {
  amount: AmountFilterState;
  onAmountChange: (next: AmountFilterState) => void;
  search: string;
  onSearchChange: (v: string) => void;
  dateStart?: string;
  dateEnd?: string;
  onDateStartChange?: (v: string) => void;
  onDateEndChange?: (v: string) => void;
  onClear: () => void;
}

function parseAmountExpression(input: string): AmountFilterState {
  const trimmed = input.trim();
  const match = trimmed.match(/^(>=|<=|=)?\s*(\d+)$/);
  if (!match) {
    return { op: "=", value: trimmed };
  }
  const op = (match[1] as AmountFilterOp) || "=";
  return { op, value: match[2] };
}

export default function Filters(props: FiltersProps) {
  const { amount, onAmountChange, search, onSearchChange, dateStart, dateEnd, onDateStartChange, onDateEndChange, onClear } = props;
  const amountInput = useMemo(() => `${amount.op}${amount.value}`, [amount]);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col">
        <label className="text-sm">Amount (=, ≥, ≤)</label>
        <input
          value={amountInput}
          onChange={(e) => onAmountChange(parseAmountExpression(e.target.value))}
          placeholder="=250 or ≥250"
          className="border rounded px-2 py-1 text-sm w-40"
        />
      </div>
      <div className="flex flex-col">
        <label className="text-sm">Client/Counterparty</label>
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="search text"
          className="border rounded px-2 py-1 text-sm w-60"
          dir="auto"
        />
      </div>
      {onDateStartChange && (
        <div className="flex flex-col">
          <label className="text-sm">Date start (DD/MM/YYYY)</label>
          <input
            value={dateStart || ""}
            onChange={(e) => onDateStartChange?.(e.target.value)}
            placeholder="01/01/2024"
            className="border rounded px-2 py-1 text-sm w-40"
          />
        </div>
      )}
      {onDateEndChange && (
        <div className="flex flex-col">
          <label className="text-sm">Date end (DD/MM/YYYY)</label>
          <input
            value={dateEnd || ""}
            onChange={(e) => onDateEndChange?.(e.target.value)}
            placeholder="31/12/2024"
            className="border rounded px-2 py-1 text-sm w-40"
          />
        </div>
      )}
      <button className="px-3 py-2 text-sm rounded bg-gray-200 hover:bg-gray-300" onClick={onClear}>
        Clear
      </button>
    </div>
  );
}

export { parseAmountExpression };

