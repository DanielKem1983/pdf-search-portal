import { buildBase, DATE_ANY, AMOUNT_ANY, normalizeAmountToNumber } from "@/lib/parse/shared";
import type { BankRow } from "@/lib/types";

export function parseBankLines(lines: string[], fileName: string): BankRow[] {
  const rows: BankRow[] = [];
  const pageIndex = 1;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const dateMatch = line.match(DATE_ANY);
    const DateVal = dateMatch ? dateMatch[0] : null;

    // amounts: assume order like amount ... balance possibly; take first numeric as amount, last numeric as balance if two
    const nums = line.match(AMOUNT_ANY) || [];
    const amount = nums[0] ? normalizeAmountToNumber(nums[0]) : null;
    const Balance = nums.length > 1 ? normalizeAmountToNumber(nums[nums.length - 1]) : null;
    let Type: BankRow["Type"] = null;
    if (typeof amount === "number") {
      Type = amount < 0 ? "debit" : "credit";
    }

    // Currency symbols or codes
    let Currency: string | null = null;
    if (/₪|ILS|NIS/.test(line)) Currency = "₪";
    else if (/\$|USD/.test(line)) Currency = "$";
    else if (/€|EUR/.test(line)) Currency = "€";

    // Counterparty/Description heuristic: remove date and numbers, keep text chunks
    const text = line
      .replace(DATE_ANY, " ")
      .replace(/[₪$€]/g, " ")
      .replace(AMOUNT_ANY, " ")
      .replace(/\s+/g, " ")
      .trim();
    const Counterparty = text || null;
    const Description = text || null;

    rows.push(
      buildBase<BankRow>(fileName, pageIndex, raw, {
        Date: DateVal,
        Amount: amount,
        Currency,
        Type,
        Balance,
        Counterparty,
        Description,
      })
    );
  }
  return rows;
}

