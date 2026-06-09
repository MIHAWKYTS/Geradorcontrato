"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useTemplateStore } from "@/store/templateStore";
import { V5ProposalTemplate } from "@/store/templateStore";
import DynamicForm from "@/components/fill/DynamicForm";
import DocumentPreview from "@/components/fill/DocumentPreview";
import FillPDFDocument from "@/components/fill/FillPDFDocument";
import OrcamentoForm, { OrcamentoData, ORCAMENTO_DEFAULT, MASTER } from "@/components/orcamento/OrcamentoForm";
import OrcamentoPDF from "@/components/orcamento/OrcamentoPDF";

const PDFDownloadLink = dynamic(
  () => import("@react-pdf/renderer").then((m) => m.PDFDownloadLink),
  { ssr: false }
);

interface LineBlock {
  index: number;
  content: string;
}

function buildLineBlocks(template: V5ProposalTemplate): LineBlock[] {
  if (template.templateHTML) {
    // Strip HTML tags for plain-text line blocks used in PDF generation
    const stripped = template.templateHTML.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return stripped.split(". ").map((s, i) => ({ index: i, content: s.trim() })).filter((b) => b.content);
  }
  // For built-in block templates, generate line blocks from defaultBlocks text content
  return template.defaultBlocks
    .filter((b) => b.type === "text")
    .map((b, i) => ({ index: i, content: (b as any).content }));
}

export default function FillPage({ params }: { params: { templateId: string } }) {
  const { templateId } = params;
  const router = useRouter();
  const { templates } = useTemplateStore();

  const [template, setTemplate] = useState<V5ProposalTemplate | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [lineBlocks, setLineBlocks] = useState<LineBlock[]>([]);
  const [mounted, setMounted] = useState(false);
  const [orcamentoData, setOrcamentoData] = useState<OrcamentoData>(ORCAMENTO_DEFAULT);

  useEffect(() => {
    setMounted(true);
    const found = templates.find((t) => t.id === templateId);
    if (!found) {
      // template-orcamento é sempre válido mesmo sem localStorage
      if (templateId === "template-orcamento") {
        setTemplate({ id: "template-orcamento", templateType: "orcamento", name: "Orçamento Profissional", description: "", category: "Vendas", sourceType: "built-in", fields: [], visualIdentity: { primaryColor: "#00B4B4", secondaryColor: "#007F7F", fontFamily: "Inter" }, defaultBlocks: [], createdAt: "" });
      } else {
        router.replace("/templates");
      }
      return;
    }
    setTemplate(found);
    setLineBlocks(buildLineBlocks(found));
    const initial: Record<string, string> = {};
    found.fields?.forEach((f) => { initial[f.id] = ""; });
    setValues(initial);
  }, [templateId, templates, router]);

  if (!mounted || !template) {
    return (
      <div className="min-h-screen bg-rocket-surface flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-rocket-red border-t-transparent rounded-full" />
      </div>
    );
  }

  const isOrcamento = template.templateType === "orcamento";
  const fields = template.fields || [];
  const genericPdfFileName = `${template.name.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.pdf`;
  const orcamentoPdfFileName = `orcamento_${orcamentoData.numero.replace(/[^a-zA-Z0-9]/g, "_")}_${new Date().toISOString().slice(0, 10)}.pdf`;
  const hasNoFields = !isOrcamento && fields.length === 0;

  return (
    <div className="min-h-screen bg-rocket-surface flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-rocket-dark border-b border-white/5 shadow-md">
        <div className="max-w-[1600px] mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-rocket-red rounded-md flex items-center justify-center shadow-red">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M13 3L4 14h7v7l9-11h-7V3z" />
              </svg>
            </div>
            <div className="hidden sm:block w-px h-6 bg-white/10" />
            <span className="text-white text-sm font-bold truncate max-w-xs">{template.name}</span>
          </div>
          <div className="flex items-center gap-3">
            {mounted && isOrcamento && (
              <PDFDownloadLink
                document={<OrcamentoPDF data={orcamentoData} />}
                fileName={orcamentoPdfFileName}
                className="flex items-center gap-2 bg-[#00B4B4] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#009999] transition-colors"
              >
                {/* @ts-ignore */}
                {({ loading }) => loading ? "Preparando..." : "Baixar PDF"}
              </PDFDownloadLink>
            )}
            {mounted && !isOrcamento && !hasNoFields && (
              <PDFDownloadLink
                document={<FillPDFDocument template={template} values={values} lineBlocks={lineBlocks} />}
                fileName={genericPdfFileName}
                className="flex items-center gap-2 bg-rocket-red text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-700 transition-colors shadow-red"
              >
                {/* @ts-ignore */}
                {({ loading }) => loading ? "Preparando..." : "Baixar PDF"}
              </PDFDownloadLink>
            )}
            <Link
              href="/templates"
              className="text-rocket-gray-light text-xs hover:text-white transition-colors flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Galeria
            </Link>
          </div>
        </div>
      </header>

      {/* ── Orçamento branch ────────────────────────────────────────────────────── */}
      {isOrcamento ? (
        <div className="flex-1 max-w-[1600px] mx-auto w-full flex gap-6 px-4 py-6">
          <aside className="w-96 flex-shrink-0">
            <div className="card sticky top-[80px] max-h-[calc(100vh-100px)] overflow-y-auto custom-scroll">
              <div className="card-header" style={{ borderTop: "3px solid #00B4B4" }}>
                <h2 className="text-sm font-bold text-rocket-dark">Orçamento</h2>
                <span className="ml-auto text-[10px] font-bold px-2 py-1 rounded-full" style={{ backgroundColor: "#e0f7f7", color: "#00B4B4" }}>
                  Profissional
                </span>
              </div>
              <div className="card-body">
                <OrcamentoForm value={orcamentoData} onChange={setOrcamentoData} />
              </div>
              <div className="px-4 pb-4">
                {mounted && (
                  <PDFDownloadLink
                    document={<OrcamentoPDF data={orcamentoData} />}
                    fileName={orcamentoPdfFileName}
                    className="w-full flex items-center justify-center gap-2 text-white py-3 px-4 rounded-xl font-bold text-sm transition-colors"
                    style={{ backgroundColor: "#00B4B4" }}
                  >
                    {/* @ts-ignore */}
                    {({ loading }) => loading ? "Preparando PDF..." : "Baixar PDF"}
                  </PDFDownloadLink>
                )}
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0">
            <div className="card">
              <div className="card-header">
                <h3 className="text-sm font-bold text-rocket-dark">Preview</h3>
                <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "#e0f7f7", color: "#00B4B4" }}>Ao vivo</span>
              </div>
              <div className="card-body p-6 space-y-4 font-sans text-sm">
                {/* Cabeçalho fixo do master */}
                <div className="rounded-lg p-5" style={{ backgroundColor: MASTER.teal }}>
                  <p className="text-white font-bold text-lg">{MASTER.empresa}</p>
                  <p className="text-white/80 text-sm">{MASTER.telefone}</p>
                </div>
                {/* Título */}
                <div className="border-b pb-4">
                  <p className="text-2xl font-bold text-gray-900">Orçamento</p>
                  <p className="font-bold" style={{ color: "#00B4B4" }}>{orcamentoData.numero}</p>
                  {orcamentoData.cliente && <p className="text-sm text-gray-500 mt-1">Cliente: {orcamentoData.cliente}</p>}
                </div>
                {/* Relatório */}
                {orcamentoData.relatorio && (
                  <div>
                    <p className="font-bold text-xs uppercase text-gray-400 mb-1">Relatório Inicial</p>
                    <p className="text-gray-600 text-sm">{orcamentoData.relatorio}</p>
                  </div>
                )}
                {/* Atividades */}
                {orcamentoData.atividades.filter(Boolean).length > 0 && (
                  <div>
                    <p className="font-bold text-xs uppercase text-gray-400 mb-1">Descrição das Atividades</p>
                    <ul className="space-y-1">
                      {orcamentoData.atividades.filter(Boolean).map((a, i) => (
                        <li key={i} className="text-gray-600 text-sm flex gap-2"><span style={{ color: "#00B4B4" }}>•</span>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {/* Tabela */}
                <div>
                  <p className="font-bold text-xs uppercase text-gray-400 mb-2">Preços</p>
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-xs font-bold text-gray-500">
                        <th className="text-left p-2 border-b">Descrição</th>
                        <th className="text-center p-2 border-b w-12">Qtd</th>
                        <th className="text-right p-2 border-b w-24">Unitário</th>
                        <th className="text-right p-2 border-b w-24">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orcamentoData.itens.map((item) => (
                        <tr key={item.id} className="border-b">
                          <td className="p-2">{item.descricao || "-"}</td>
                          <td className="p-2 text-center">{item.qtd}</td>
                          <td className="p-2 text-right">R$ {item.unitario.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</td>
                          <td className="p-2 text-right">R$ {(item.qtd * item.unitario).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={3} className="p-2 text-right font-bold">Total:</td>
                        <td className="p-2 text-right font-bold" style={{ color: "#00B4B4" }}>
                          R$ {(orcamentoData.itens.reduce((s, i) => s + i.qtd * i.unitario, 0)).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          </main>
        </div>
      ) : hasNoFields ? (
        /* ── Sem campos ──────────────────────────────────────────────────────── */
        <div className="flex-1 flex items-center justify-center flex-col gap-4 text-center px-4">
          <svg className="w-12 h-12 text-rocket-border" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-rocket-dark font-bold">Este template não possui campos editáveis</p>
          <p className="text-rocket-gray text-sm max-w-sm">
            Para usar este template, acesse o Editor V4 onde você pode editar os blocos diretamente.
          </p>
          <Link href="/v4" className="btn-primary">Abrir no Editor V4</Link>
        </div>
      ) : (
        /* ── Generic field filler ────────────────────────────────────────────── */
        <div className="flex-1 max-w-[1600px] mx-auto w-full flex gap-6 px-4 py-6">
          <aside className="w-80 flex-shrink-0">
            <div className="card sticky top-[80px] max-h-[calc(100vh-100px)] overflow-y-auto custom-scroll">
              <div className="card-header">
                <h2 className="text-sm font-bold text-rocket-dark">Preencher Campos</h2>
                <span className="ml-auto text-[10px] text-rocket-gray bg-rocket-surface px-2 py-1 rounded-full">
                  {fields.length} campo{fields.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="card-body">
                <DynamicForm fields={fields} values={values} onChange={(id, val) => setValues((prev) => ({ ...prev, [id]: val }))} />
              </div>
              <div className="px-4 pb-4">
                {mounted && (
                  <PDFDownloadLink
                    document={<FillPDFDocument template={template} values={values} lineBlocks={lineBlocks} />}
                    fileName={genericPdfFileName}
                    className="w-full flex items-center justify-center gap-2 bg-rocket-red text-white py-3 px-4 rounded-xl font-bold text-sm hover:bg-red-700 transition-colors shadow-red"
                  >
                    {/* @ts-ignore */}
                    {({ loading }) => loading ? "Preparando PDF..." : "Baixar PDF"}
                  </PDFDownloadLink>
                )}
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0">
            <div className="card">
              <div className="card-header">
                <h3 className="text-sm font-bold text-rocket-dark">Preview</h3>
                <span className="ml-auto text-[10px] text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Ao vivo</span>
              </div>
              <div className="card-body">
                <DocumentPreview
                  lineBlocks={lineBlocks}
                  fields={fields}
                  values={values}
                  templateHTML={template.templateHTML}
                />
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
