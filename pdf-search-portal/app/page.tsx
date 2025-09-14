"use client";
import { useMemo, useState, useCallback } from "react";
import Section from "@/components/Section";
import UploadBox from "@/components/UploadBox";
import Filters, { parseAmountExpression } from "@/components/Filters";
import Table, { Column } from "@/components/Table";
import type { BankRow, PayboxRow, ShviroRow } from "@/lib/types";
import { downloadAsCsv } from "@/lib/csv";
import { parseDateStringToKey } from "@/lib/parse/shared";

interface ParseResponse {
  shviro1: ShviroRow[];
  shviro2: ShviroRow[];
  bank: BankRow[];
  paybox: PayboxRow[];
}

export default function Home() {
  const [files, setFiles] = useState<{ [k: string]: File | null }>({
    shviro1: null,
    shviro2: null,
    bank: null,
    paybox: null,
  });
  const [data, setData] = useState<ParseResponse>({ shviro1: [], shviro2: [], bank: [], paybox: [] });

  // Global filters
  const [globalAmount, setGlobalAmount] = useState(() => parseAmountExpression(""));
  const [globalText, setGlobalText] = useState("");

  // Per-table filters
  const [shviro1Filt, setShviro1Filt] = useState({ amount: parseAmountExpression(""), text: "", start: "", end: "" });
  const [shviro2Filt, setShviro2Filt] = useState({ amount: parseAmountExpression(""), text: "", start: "", end: "" });
  const [bankFilt, setBankFilt] = useState({ amount: parseAmountExpression(""), text: "", start: "", end: "" });
  const [payboxFilt, setPayboxFilt] = useState({ amount: parseAmountExpression(""), text: "", start: "", end: "" });

  async function handleParse() {
    const form = new FormData();
    if (files.shviro1) form.append("shviro1.pdf", files.shviro1);
    if (files.shviro2) form.append("shviro2.pdf", files.shviro2);
    if (files.bank) form.append("bank.pdf", files.bank);
    if (files.paybox) form.append("paybox.pdf", files.paybox);
    const res = await fetch("/api/parse", { method: "POST", body: form });
    if (!res.ok) {
      alert("Parse failed");
      return;
    }
    const json = (await res.json()) as ParseResponse;
    setData(json);
  }

  function amountMatches(amount: number | null, expr: { op: string; value: string }) {
    if (!expr.value) return true;
    const num = Number(expr.value);
    if (Number.isNaN(num)) return true;
    if (amount == null) return false;
    if (expr.op === ">=") return amount >= num;
    if (expr.op === "<=") return amount <= num;
    return amount === num;
  }

  function textMatches(s: string | null, q: string) {
    if (!q) return true;
    const hay = (s || "").toLocaleLowerCase();
    return hay.includes(q.toLocaleLowerCase());
  }

  function inDateRange(dateStr: string | null, start: string, end: string) {
    if (!start && !end) return true;
    const key = parseDateStringToKey(dateStr);
    const s = parseDateStringToKey(start || null);
    const e = parseDateStringToKey(end || null);
    if (key == null) return false;
    if (s != null && key < s) return false;
    if (e != null && key > e) return false;
    return true;
  }

  // Global filter function across all tables
  const globalRowMatch = useCallback(
    (rawLine: string, amount: number | null, counterpartyLike: string | null) => {
      const amountOk = amountMatches(amount, globalAmount) || (globalAmount.value && rawLine.includes(globalAmount.value));
      const textOk = textMatches(counterpartyLike || rawLine, globalText);
      return amountOk && textOk;
    },
    [globalAmount, globalText]
  );

  const shviroColumns = useMemo<Column<ShviroRow>[]>(
    () => [
      { key: "Client", header: "Client", rtl: true },
      { key: "City", header: "City", rtl: true },
      { key: "Phone", header: "Phone" },
      { key: "Amount", header: "Amount" },
      { key: "Status", header: "Status", rtl: true },
      { key: "CoordDate", header: "CoordDate" },
      { key: "OrderNo", header: "OrderNo" },
      { key: "fileName", header: "File" },
      { key: "page", header: "Page" },
      { key: "rawLine", header: "Raw", rtl: true },
    ],
    []
  );
  const bankColumns = useMemo<Column<BankRow>[]>(
    () => [
      { key: "Date", header: "Date" },
      { key: "Amount", header: "Amount" },
      { key: "Currency", header: "Currency" },
      { key: "Type", header: "Type" },
      { key: "Balance", header: "Balance" },
      { key: "Counterparty", header: "Counterparty", rtl: true },
      { key: "Description", header: "Description", rtl: true },
      { key: "fileName", header: "File" },
      { key: "page", header: "Page" },
      { key: "rawLine", header: "Raw", rtl: true },
    ],
    []
  );
  const payboxColumns = useMemo<Column<PayboxRow>[]>(
    () => [
      { key: "Date", header: "Date" },
      { key: "Amount", header: "Amount" },
      { key: "Client", header: "Client", rtl: true },
      { key: "Phone", header: "Phone" },
      { key: "Description", header: "Description", rtl: true },
      { key: "fileName", header: "File" },
      { key: "page", header: "Page" },
      { key: "rawLine", header: "Raw", rtl: true },
    ],
    []
  );

  // Filtered datasets per table combining global and per-table filters
  const shviro1Rows = useMemo(() => {
    return data.shviro1.filter((r) =>
      globalRowMatch(r.rawLine, r.Amount, r.Client || r.City) &&
      amountMatches(r.Amount, shviro1Filt.amount) &&
      (textMatches(r.Client, shviro1Filt.text) || textMatches(r.City, shviro1Filt.text) || r.rawLine.toLowerCase().includes(shviro1Filt.text.toLowerCase())) &&
      inDateRange(r.CoordDate, shviro1Filt.start, shviro1Filt.end)
    );
  }, [data.shviro1, globalAmount, globalText, shviro1Filt]);

  const shviro2Rows = useMemo(() => {
    return data.shviro2.filter((r) =>
      globalRowMatch(r.rawLine, r.Amount, r.Client || r.City) &&
      amountMatches(r.Amount, shviro2Filt.amount) &&
      (textMatches(r.Client, shviro2Filt.text) || textMatches(r.City, shviro2Filt.text) || r.rawLine.toLowerCase().includes(shviro2Filt.text.toLowerCase())) &&
      inDateRange(r.CoordDate, shviro2Filt.start, shviro2Filt.end)
    );
  }, [data.shviro2, globalAmount, globalText, shviro2Filt]);

  const bankRows = useMemo(() => {
    return data.bank.filter((r) =>
      globalRowMatch(r.rawLine, r.Amount, r.Counterparty || r.Description) &&
      amountMatches(r.Amount, bankFilt.amount) &&
      (textMatches(r.Counterparty, bankFilt.text) || textMatches(r.Description, bankFilt.text) || r.rawLine.toLowerCase().includes(bankFilt.text.toLowerCase())) &&
      inDateRange(r.Date, bankFilt.start, bankFilt.end)
    );
  }, [data.bank, globalAmount, globalText, bankFilt]);

  const payboxRows = useMemo(() => {
    return data.paybox.filter((r) =>
      globalRowMatch(r.rawLine, r.Amount, r.Client || r.Description) &&
      amountMatches(r.Amount, payboxFilt.amount) &&
      (textMatches(r.Client, payboxFilt.text) || textMatches(r.Description, payboxFilt.text) || r.rawLine.toLowerCase().includes(payboxFilt.text.toLowerCase())) &&
      inDateRange(r.Date, payboxFilt.start, payboxFilt.end)
    );
  }, [data.paybox, globalAmount, globalText, payboxFilt]);

  function exportCsv(rows: object[], filename: string) {
    if (rows.length === 0) {
      alert("No rows to export");
      return;
    }
    downloadAsCsv(rows, filename);
  }

  return (
    <div className="min-h-screen p-6 flex flex-col gap-6">
      <Section title="Global Search">
        <Filters
          amount={globalAmount}
          onAmountChange={setGlobalAmount}
          search={globalText}
          onSearchChange={setGlobalText}
          onClear={() => {
            setGlobalAmount(parseAmountExpression(""));
            setGlobalText("");
          }}
        />
      </Section>

      <Section title="Shviro Logistics">
        <div className="flex flex-col gap-4">
          <UploadBox id="shviro1" label="Upload Shviro #1 (PDF)" onFileChange={(f) => setFiles((s) => ({ ...s, shviro1: f }))} />
          <Filters
            amount={shviro1Filt.amount}
            onAmountChange={(v) => setShviro1Filt((s) => ({ ...s, amount: v }))}
            search={shviro1Filt.text}
            onSearchChange={(v) => setShviro1Filt((s) => ({ ...s, text: v }))}
            dateStart={shviro1Filt.start}
            dateEnd={shviro1Filt.end}
            onDateStartChange={(v) => setShviro1Filt((s) => ({ ...s, start: v }))}
            onDateEndChange={(v) => setShviro1Filt((s) => ({ ...s, end: v }))}
            onClear={() => setShviro1Filt({ amount: parseAmountExpression(""), text: "", start: "", end: "" })}
          />
          <div className="flex gap-2">
            <button className="px-3 py-2 rounded bg-blue-600 text-white" onClick={handleParse}>Parse</button>
            <button className="px-3 py-2 rounded bg-gray-200" onClick={() => exportCsv(shviro1Rows, "shviro1.csv")}>Export CSV</button>
          </div>
          <Table id="shviro1" columns={shviroColumns} rows={shviro1Rows} highlight={globalText} />
        </div>

        <div className="flex flex-col gap-4">
          <UploadBox id="shviro2" label="Upload Shviro #2 (PDF)" onFileChange={(f) => setFiles((s) => ({ ...s, shviro2: f }))} />
          <Filters
            amount={shviro2Filt.amount}
            onAmountChange={(v) => setShviro2Filt((s) => ({ ...s, amount: v }))}
            search={shviro2Filt.text}
            onSearchChange={(v) => setShviro2Filt((s) => ({ ...s, text: v }))}
            dateStart={shviro2Filt.start}
            dateEnd={shviro2Filt.end}
            onDateStartChange={(v) => setShviro2Filt((s) => ({ ...s, start: v }))}
            onDateEndChange={(v) => setShviro2Filt((s) => ({ ...s, end: v }))}
            onClear={() => setShviro2Filt({ amount: parseAmountExpression(""), text: "", start: "", end: "" })}
          />
          <div className="flex gap-2">
            <button className="px-3 py-2 rounded bg-blue-600 text-white" onClick={handleParse}>Parse</button>
            <button className="px-3 py-2 rounded bg-gray-200" onClick={() => exportCsv(shviro2Rows, "shviro2.csv")}>Export CSV</button>
          </div>
          <Table id="shviro2" columns={shviroColumns} rows={shviro2Rows} highlight={globalText} />
        </div>
      </Section>

      <Section title="Bank Statement">
        <div className="flex flex-col gap-4">
          <UploadBox id="bank" label="Upload Bank (PDF)" onFileChange={(f) => setFiles((s) => ({ ...s, bank: f }))} />
          <Filters
            amount={bankFilt.amount}
            onAmountChange={(v) => setBankFilt((s) => ({ ...s, amount: v }))}
            search={bankFilt.text}
            onSearchChange={(v) => setBankFilt((s) => ({ ...s, text: v }))}
            dateStart={bankFilt.start}
            dateEnd={bankFilt.end}
            onDateStartChange={(v) => setBankFilt((s) => ({ ...s, start: v }))}
            onDateEndChange={(v) => setBankFilt((s) => ({ ...s, end: v }))}
            onClear={() => setBankFilt({ amount: parseAmountExpression(""), text: "", start: "", end: "" })}
          />
          <div className="flex gap-2">
            <button className="px-3 py-2 rounded bg-blue-600 text-white" onClick={handleParse}>Parse</button>
            <button className="px-3 py-2 rounded bg-gray-200" onClick={() => exportCsv(bankRows, "bank.csv")}>Export CSV</button>
          </div>
          <Table id="bank" columns={bankColumns} rows={bankRows} highlight={globalText} />
        </div>
      </Section>

      <Section title="PayBox">
        <div className="flex flex-col gap-4">
          <UploadBox id="paybox" label="Upload PayBox (PDF)" onFileChange={(f) => setFiles((s) => ({ ...s, paybox: f }))} />
          <Filters
            amount={payboxFilt.amount}
            onAmountChange={(v) => setPayboxFilt((s) => ({ ...s, amount: v }))}
            search={payboxFilt.text}
            onSearchChange={(v) => setPayboxFilt((s) => ({ ...s, text: v }))}
            dateStart={payboxFilt.start}
            dateEnd={payboxFilt.end}
            onDateStartChange={(v) => setPayboxFilt((s) => ({ ...s, start: v }))}
            onDateEndChange={(v) => setPayboxFilt((s) => ({ ...s, end: v }))}
            onClear={() => setPayboxFilt({ amount: parseAmountExpression(""), text: "", start: "", end: "" })}
          />
          <div className="flex gap-2">
            <button className="px-3 py-2 rounded bg-blue-600 text-white" onClick={handleParse}>Parse</button>
            <button className="px-3 py-2 rounded bg-gray-200" onClick={() => exportCsv(payboxRows, "paybox.csv")}>Export CSV</button>
          </div>
          <Table id="paybox" columns={payboxColumns} rows={payboxRows} highlight={globalText} />
        </div>
      </Section>
    </div>
  );
}
