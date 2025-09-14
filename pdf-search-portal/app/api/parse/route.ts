import { NextResponse } from "next/server";
import { parseShviroLines } from "@/lib/parse/shviro";
import { parseBankLines } from "@/lib/parse/bank";
import { parsePayboxLines } from "@/lib/parse/paybox";
import { parsePageMarkers } from "@/lib/parse/shared";
import type { ParsedResponse } from "@/lib/types";

const MAX_MB = 30;
const MAX_BYTES = MAX_MB * 1024 * 1024;

async function parsePdfFile(file: File | null): Promise<string[] | null> {
  if (!file) return null;
  if (file.type !== "application/pdf") {
    throw new Response("Unsupported content-type", { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    throw new Response("File too large", { status: 413 });
  }
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const { default: pdfParse } = await import("pdf-parse");
  const data = await pdfParse(buffer);
  const lines = parsePageMarkers(data.text);
  return lines;
}

function isResponse(err: unknown): err is Response {
  return typeof Response !== "undefined" && err instanceof Response;
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const shviro1File = form.get("shviro1.pdf");
    const shviro2File = form.get("shviro2.pdf");
    const bankFile = form.get("bank.pdf");
    const payboxFile = form.get("paybox.pdf");

    const files: Record<string, File | null> = {
      shviro1: shviro1File instanceof File ? shviro1File : null,
      shviro2: shviro2File instanceof File ? shviro2File : null,
      bank: bankFile instanceof File ? bankFile : null,
      paybox: payboxFile instanceof File ? payboxFile : null,
    };

    const [shviro1Lines, shviro2Lines, bankLines, payboxLines] = await Promise.all([
      parsePdfFile(files.shviro1),
      parsePdfFile(files.shviro2),
      parsePdfFile(files.bank),
      parsePdfFile(files.paybox),
    ]);

    const response: ParsedResponse = {
      shviro1: shviro1Lines ? parseShviroLines(shviro1Lines, files.shviro1!.name) : [],
      shviro2: shviro2Lines ? parseShviroLines(shviro2Lines, files.shviro2!.name) : [],
      bank: bankLines ? parseBankLines(bankLines, files.bank!.name) : [],
      paybox: payboxLines ? parsePayboxLines(payboxLines, files.paybox!.name) : [],
    };

    return NextResponse.json(response);
  } catch (err: unknown) {
    if (isResponse(err)) return err;
    console.error("/api/parse error", err);
    return NextResponse.json({ error: "Failed to parse PDFs" }, { status: 500 });
  }
}

