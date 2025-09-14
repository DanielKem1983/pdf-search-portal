export type AmountOp = '=' | '>=' | '<=';

export interface ParsedResponse {
  shviro1: ShviroRow[];
  shviro2: ShviroRow[];
  bank: BankRow[];
  paybox: PayboxRow[];
}

export interface BaseRow {
  fileName: string;
  page: number | null;
  rawLine: string;
}

export interface ShviroRow extends BaseRow {
  Client: string | null;
  City: string | null;
  Phone: string | null;
  Amount: number | null;
  Status: string | null; // בוצע|חלקית|לא בוצע
  CoordDate: string | null; // DD/MM/YY[YY]
  OrderNo: string | null;
}

export interface BankRow extends BaseRow {
  Date: string | null;
  Amount: number | null; // negative for debits
  Currency: string | null; // ₪, ILS, NIS, $, €
  Type: 'debit' | 'credit' | null;
  Balance: number | null;
  Counterparty: string | null;
  Description: string | null;
}

export interface PayboxRow extends BaseRow {
  Date: string | null;
  Amount: number | null;
  Client: string | null;
  Phone: string | null;
  Description: string | null;
}

export interface AmountFilter {
  op: AmountOp;
  value: number | null;
}

export interface DateRangeFilter {
  start: string | null; // DD/MM/YY[YY]
  end: string | null;
}

export interface GlobalSearchState {
  amount: AmountFilter;
  counterparty: string; // Client/Counterparty substring
}

