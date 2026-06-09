import { NextRequest, NextResponse } from "next/server";
import { createRequire } from "module";
import logger from "@/lib/logger";
import { checkRateLimit } from "@/lib/rate-limit";
import { CandidateField } from "@/types/v4-blocks";

const require = createRequire(import.meta.url);

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const PDF_PARSE_TIMEOUT = 15000;

// ─── Candidate field detection ─────────────────────────────────────────────────
function detectCandidates(text: string): CandidateField[] {
  const candidates: CandidateField[] = [];
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  const codeRegex = /\b[A-Z]{2,}\.\d{3,}\b/g;
  const currencyRegex = /R\$\s*[\d.,]+/g;
  const dateRegex = /\b\d{1,2}\/\d{2}\/\d{4}\b|\b\d{1,2} de \w+ de \d{4}\b/g;

  lines.forEach((line, idx) => {
    const addIfNew = (match: string, type: CandidateField["type"]) => {
      if (!candidates.some((c) => c.originalText === match)) {
        candidates.push({
          id: crypto.randomUUID(),
          originalText: match,
          type,
          blockIndex: idx,
        });
      }
    };

    let m: RegExpExecArray | null;
    codeRegex.lastIndex = 0;
    while ((m = codeRegex.exec(line)) !== null) addIfNew(m[0], "code");
    currencyRegex.lastIndex = 0;
    while ((m = currencyRegex.exec(line)) !== null) addIfNew(m[0], "currency");
    dateRegex.lastIndex = 0;
    while ((m = dateRegex.exec(line)) !== null) addIfNew(m[0], "date");
  });

  return candidates;
}

// ─── PDF text → blocks ─────────────────────────────────────────────────────────
function textToBlocks(rawText: string, fileName: string) {
  const blocks: any[] = [];

  blocks.push({
    id: crypto.randomUUID(),
    type: "cover",
    companyName: "",
    companySubtitle: "",
    title: fileName.replace(/\.pdf$/i, "").toUpperCase(),
    clientName: "",
    date: new Date().toLocaleDateString("pt-BR"),
    bgColor: "#1a1a1a",
    accentColor: "#ff0000",
    textColor: "#ffffff",
  });

  const paragraphs = rawText
    .split(/\n{2,}/)
    .map((p) => p.replace(/[ \t]+/g, " ").replace(/\n/g, " ").trim())
    .filter((p) => p.length > 3);

  for (const p of paragraphs) {
    const lp = p.toLowerCase();

    if (lp.includes("assinatura") || lp.includes("contratante") || lp.includes("contratada")) {
      blocks.push({ id: crypto.randomUUID(), type: "signatures", clientName: "", rocketResponsible: "" });
      continue;
    }

    if ((lp.includes("r$") || lp.includes("investimento") || lp.includes("valor total")) && p.length < 300) {
      blocks.push({ id: crypto.randomUUID(), type: "investment", installments: 1, paymentConditions: p });
      continue;
    }

    const words = p.split(" ");
    const isTitle = p === p.toUpperCase() && p.length >= 3 && p.length < 100 && words.length <= 12;
    blocks.push({ id: crypto.randomUUID(), type: "text", content: isTitle ? `### ${p}` : p });
  }

  return blocks;
}

// ─── Text → line blocks for field editor ──────────────────────────────────────
function textToLineBlocks(text: string): { index: number; content: string }[] {
  return text
    .split("\n")
    .map((line, i) => ({ index: i, content: line.trim() }))
    .filter((l) => l.content.length > 0);
}

// ─── PDF parse with timeout ────────────────────────────────────────────────────
async function parsePdfWithTimeout(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Timeout no processamento do PDF")), PDF_PARSE_TIMEOUT);

    if (typeof (globalThis as any).DOMMatrix === "undefined") {
      (globalThis as any).DOMMatrix = class DOMMatrix {
        constructor() {}
        static fromFloat64Array() { return new (globalThis as any).DOMMatrix(); }
        static fromFloat32Array() { return new (globalThis as any).DOMMatrix(); }
        static fromMatrix() { return new (globalThis as any).DOMMatrix(); }
        multiply() { return this; } translate() { return this; } scale() { return this; }
        rotate() { return this; } inverse() { return this; }
      };
    }

    const pdfParse = require("pdf-parse");
    pdfParse(buffer)
      .then((result: any) => { clearTimeout(timeout); resolve(result.text); })
      .catch((err: any) => { clearTimeout(timeout); reject(err); });
  });
}

// ─── Route handler ─────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";

  if (!checkRateLimit(ip)) {
    logger.warn({ ip }, "Rate limit exceeded");
    return NextResponse.json({ error: "Muitas requisições. Tente novamente em 1 minuto." }, { status: 429 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });

    const ext = file.name.split(".").pop()?.toLowerCase();

    // ── JSON import ──────────────────────────────────────────────────────────
    if (ext === "json") {
      const text = await file.text();
      try {
        const jsonData = JSON.parse(text);
        return NextResponse.json({
          type: "json",
          name: file.name.replace(/\.json$/i, ""),
          blocks: jsonData.blocks || jsonData,
          visualIdentity: jsonData.visualIdentity || null,
        });
      } catch {
        return NextResponse.json({ error: "Arquivo JSON inválido." }, { status: 400 });
      }
    }

    // ── DOCX ─────────────────────────────────────────────────────────────────
    if (ext === "docx") {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: "Arquivo muito grande (máx 20MB)." }, { status: 400 });
      }
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const mammoth = require("mammoth");

      const [rawResult, htmlResult] = await Promise.all([
        mammoth.extractRawText({ buffer }),
        mammoth.convertToHtml({ buffer }),
      ]);

      const rawText = rawResult.value as string;
      const templateHTML = htmlResult.value as string;

      const lineBlocks = textToLineBlocks(rawText);
      const candidates = detectCandidates(rawText);

      logger.info({ fileName: file.name, lines: lineBlocks.length, candidates: candidates.length }, "DOCX processed");

      return NextResponse.json({
        type: "docx",
        name: file.name.replace(/\.docx$/i, ""),
        lineBlocks,
        templateHTML,
        candidates,
      });
    }

    // ── PDF ───────────────────────────────────────────────────────────────────
    if (ext === "pdf") {
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        return NextResponse.json({ error: "Apenas arquivos PDF, DOCX ou JSON são permitidos." }, { status: 400 });
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: "Arquivo muito grande (máx 20MB)." }, { status: 400 });
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      let rawText = "";

      try {
        rawText = await parsePdfWithTimeout(buffer);
      } catch (pdfErr: any) {
        const fileSignature = buffer.slice(0, 50).toString("utf8");
        logger.error({ error: pdfErr.message, fileName: file.name }, "PDF parse error");
        const status = pdfErr.message.includes("Timeout") ? 504 : 422;
        return NextResponse.json({
          error: fileSignature.toLowerCase().includes("<html")
            ? "O servidor recebeu um arquivo HTML em vez de PDF."
            : (pdfErr.message || "Erro ao processar PDF."),
        }, { status });
      }

      if (!rawText.trim()) {
        return NextResponse.json({ error: "PDF sem texto extraível." }, { status: 422 });
      }

      const lineBlocks = textToLineBlocks(rawText);
      const candidates = detectCandidates(rawText);
      const blocks = textToBlocks(rawText, file.name);

      logger.info({ fileName: file.name, blocks: blocks.length, candidates: candidates.length }, "PDF processed");

      return NextResponse.json({
        type: "pdf",
        name: file.name.replace(/\.pdf$/i, ""),
        lineBlocks,
        blocks,
        candidates,
      });
    }

    return NextResponse.json({ error: "Formato não suportado. Envie PDF, DOCX ou JSON." }, { status: 400 });

  } catch (err: any) {
    logger.error({ error: err.message, stack: err.stack }, "Internal API Error in upload-template");
    return NextResponse.json({ error: "Erro interno no servidor." }, { status: 500 });
  }
}
