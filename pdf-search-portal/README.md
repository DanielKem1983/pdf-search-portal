## PDF Search Portal

A minimal in-memory PDF parsing portal with four inputs (Shviro #1, Shviro #2, Bank Statement, PayBox). It parses PDFs on the server using `pdf-parse`, displays three tables (2× Shviro + Bank + PayBox), supports Global Search (amount and text) that applies to all tables with match highlighting, per-table filters, and CSV export. No data is persisted.

### Stack
- Next.js 14+ App Router, TypeScript
- pdf-parse, papaparse, zod
- Tailwind (CNA v4 minimal)

### Local Development
```bash
npm install
npm run dev
# open http://localhost:3000
```

### Usage
1. In Global Search:
   - Amount supports expressions: `=250`, `>=250`, `<=250`, or plain `250`.
   - Client/Counterparty: case-insensitive, Hebrew supported; applies to all tables.
2. Upload PDFs:
   - Shviro #1, Shviro #2, Bank, PayBox. Max 30MB each. PDFs only.
3. Click Parse in any section to (re)parse currently selected files.
4. Use per-table filters (amount, text, optional date range) to refine.
5. Export CSV per table.

Notes:
- All parsing is in-memory. No server disk writes.
- Hebrew text is rendered as-is; RTL is enabled on relevant cells.

### API
- POST `/api/parse` accepts FormData fields: `shviro1.pdf?`, `shviro2.pdf?`, `bank.pdf?`, `paybox.pdf?`
- Response JSON: `{ shviro1: ShviroRow[], shviro2: ShviroRow[], bank: BankRow[], paybox: PayboxRow[] }`
- Limits: reject non-PDF, 413 if > 30MB. Files are processed in memory.

### Deploy on Vercel
1. Push to GitHub/GitLab/Bitbucket.
2. In Vercel: New Project → Import repo → Framework Preset: Next.js.
3. No env vars or special settings required. The API route dynamically imports `pdf-parse` and avoids disk writes.

### License
MIT
