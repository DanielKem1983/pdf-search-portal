// Types imported only for reference, not used here

export const DATE_ANY = /(\d{1,2}\/\d{1,2}\/\d{2,4})/;
export const HEBREW_STATUS = /(בוצע|חלקית|לא בוצע)/;
export const PHONE_IL = /0\d{8,9}/;
export const AMOUNT_ANY = /[-(]?[\d.,]+[)]?/g;
export const CURRENCY_SYM = /[₪$€]/;

export function normalizeAmountToNumber(raw: string | null | undefined): number | null {
  if (!raw) return null;
  let s = raw.trim();
  let isNegative = false;
  if (s.startsWith("-")) {
    isNegative = true;
    s = s.slice(1);
  }
  if (s.startsWith("(") && s.endsWith(")")) {
    isNegative = true;
    s = s.slice(1, -1);
  }
  // Remove currency symbols and spaces
  s = s.replace(/[₪$,€\s]/g, "");
  // Identify decimal separator heuristically: if both . and , exist, last one is decimal
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  if (lastDot !== -1 && lastComma !== -1) {
    const decPos = Math.max(lastDot, lastComma);
    const integerPart = s.slice(0, decPos).replace(/[.,]/g, "");
    const decimalPart = s.slice(decPos + 1).replace(/[.,]/g, "");
    s = integerPart + "." + decimalPart;
  } else {
    // Remove thousands separators
    s = s.replace(/[.,\s]/g, "");
  }
  const n = Number(s);
  if (Number.isNaN(n)) return null;
  return isNegative ? -Math.round(n) : Math.round(n);
}

export function extractFirst<T>(match: RegExpMatchArray | null): string | null {
  if (!match || match.length === 0) return null;
  return match[1] ?? match[0] ?? null;
}

export function ensureStringOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

export function parsePageMarkers(text: string): string[] {
  // pdf-parse returns text with \n, but does not include explicit page markers by default.
  // We return lines as-is; upstream caller can pass page index context during iteration.
  return text.split(/\r?\n/);
}

export function buildBase<T extends { fileName: string; page: number | null; rawLine: string }>(
  fileName: string,
  page: number | null,
  rawLine: string,
  extra: Omit<T, "fileName" | "page" | "rawLine">
): T {
  return { fileName, page, rawLine, ...(extra as object) } as T;
}

export function pickLastNumericAmountFromLine(line: string): number | null {
  const tokens = line.match(AMOUNT_ANY);
  if (!tokens || tokens.length === 0) return null;
  const last = tokens[tokens.length - 1];
  return normalizeAmountToNumber(last);
}

export function isProbablyHebrew(s: string): boolean {
  return /[\u0590-\u05FF]/.test(s);
}

export function parseDateStringToKey(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  const m = dateStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (!m) return null;
  const dd = m[1];
  const mm = m[2];
  const yy = m[3];
  const day = dd.padStart(2, "0");
  const month = mm.padStart(2, "0");
  let year = yy;
  if (yy.length === 2) {
    const y = parseInt(yy, 10);
    year = (y >= 70 ? 1900 + y : 2000 + y).toString();
  }
  return parseInt(`${year}${month}${day}`, 10);
}

export function includesCaseInsensitive(haystack: string | null | undefined, needle: string | null | undefined): boolean {
  if (!needle) return true;
  if (!haystack) return false;
  return haystack.toLocaleLowerCase().includes(needle.toLocaleLowerCase());
}


