declare module "pdf-parse" {
  interface PDFInfo {
    numpages: number;
    numrender: number;
    info: Record<string, unknown>;
    metadata?: unknown;
    version: string;
    text: string;
  }
  function pdf(buffer: Buffer | Uint8Array): Promise<PDFInfo>;
  export default pdf;
}

