import { buildBase, DATE_ANY, HEBREW_STATUS, PHONE_IL, pickLastNumericAmountFromLine, extractFirst } from "@/lib/parse/shared";
import type { ShviroRow } from "@/lib/types";

export function parseShviroLines(lines: string[], fileName: string): ShviroRow[] {
  const rows: ShviroRow[] = [];
  const pageIndex = 1; // best-effort; pdf-parse lacks markers
  let lastSeenDate: string | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const dateMatch = extractFirst(line.match(DATE_ANY));
    const date: string | null = dateMatch || lastSeenDate;
    if (dateMatch) {
      lastSeenDate = dateMatch;
    }
    const status = extractFirst(line.match(HEBREW_STATUS));
    const phone = extractFirst(line.match(PHONE_IL));
    const amount = pickLastNumericAmountFromLine(line);

    // Heuristic for client/city: split by hyphens or tabs, take first 1-2 tokens containing Hebrew/letters
    let Client: string | null = null;
    let City: string | null = null;
    const parts = line.split(/[\-|•\t]+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) {
      Client = parts[0] || null;
    }
    if (parts.length > 1) {
      City = parts[1] || null;
    }

    // OrderNo heuristic: search for long digits sequences (6+)
    const orderMatch = line.match(/\b\d{6,}\b/);
    const OrderNo = orderMatch ? orderMatch[0] : null;

    rows.push(
      buildBase<ShviroRow>(fileName, pageIndex, raw, {
        Client,
        City,
        Phone: phone,
        Amount: amount,
        Status: status,
        CoordDate: date,
        OrderNo,
      })
    );
  }
  return rows;
}

