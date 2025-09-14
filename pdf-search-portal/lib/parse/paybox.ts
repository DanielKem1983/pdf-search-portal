import { buildBase, DATE_ANY, PHONE_IL, AMOUNT_ANY, normalizeAmountToNumber } from "@/lib/parse/shared";
import type { PayboxRow } from "@/lib/types";

export function parsePayboxLines(lines: string[], fileName: string): PayboxRow[] {
  const rows: PayboxRow[] = [];
  const pageIndex = 1;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const DateVal = line.match(DATE_ANY)?.[0] ?? null;
    const nums = line.match(AMOUNT_ANY) || [];
    const amount = nums.length > 0 ? normalizeAmountToNumber(nums[0]) : null;
    const Phone = line.match(PHONE_IL)?.[0] ?? null;

    // Client/Description heuristic: strip date, amount tokens, phone
    const text = line
      .replace(DATE_ANY, " ")
      .replace(PHONE_IL, " ")
      .replace(/[₪$€]/g, " ")
      .replace(AMOUNT_ANY, " ")
      .replace(/\s+/g, " ")
      .trim();
    const Client = text || null;
    const Description = text || null;

    rows.push(
      buildBase<PayboxRow>(fileName, pageIndex, raw, {
        Date: DateVal,
        Amount: amount,
        Client,
        Phone,
        Description,
      })
    );
  }
  return rows;
}

