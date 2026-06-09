"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTemplateStore } from "@/store/templateStore";
import { TemplateField, CandidateField } from "@/types/v4-blocks";
import ContentBlocks from "@/components/template-editor/ContentBlocks";
import FieldsList from "@/components/template-editor/FieldsList";
import { TemplateCategory } from "@/types/v4-blocks";

interface UploadData {
  type: "pdf" | "docx";
  name: string;
  lineBlocks: { index: number; content: string }[];
  candidates: CandidateField[];
  templateHTML?: string;
}

export default function TemplateEditorPage() {
  const router = useRouter();
  const { addTemplate } = useTemplateStore();

  const [uploadData, setUploadData] = useState<UploadData | null>(null);
  const [fields, setFields] = useState<TemplateField[]>([]);
  const [templateName, setTemplateName] = useState("");
  const [templateCategory, setTemplateCategory] = useState("Geral");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("template-editor-data");
    if (!raw) {
      router.replace("/templates");
      return;
    }
    try {
      const data: UploadData = JSON.parse(raw);
      setUploadData(data);
      setTemplateName(data.name);
      // Pre-mark all detected candidates as fields
      const preMarked: TemplateField[] = data.candidates.map((c) => ({
        id: crypto.randomUUID(),
        name: c.originalText.toLowerCase().replace(/[^a-z0-9]/g, "_"),
        label: c.originalText,
        originalText: c.originalText,
        type: c.type === "currency" ? "currency" : c.type === "date" ? "date" : c.type === "code" ? "text" : "text",
      }));
      setFields(preMarked);
    } catch {
      router.replace("/templates");
    }
  }, [router]);

  const handleSave = () => {
    if (!templateName.trim()) {
      setError("Dê um nome para o template.");
      return;
    }
    if (fields.length === 0) {
      setError("Marque pelo menos um campo para criar o template.");
      return;
    }
    setError(null);
    setIsSaving(true);

    addTemplate({
      name: templateName.trim(),
      description: `Template ${uploadData?.type === "docx" ? "DOCX" : "PDF"}: ${templateName}`,
      category: templateCategory as TemplateCategory,
      visualIdentity: { primaryColor: "#1a1a1a", secondaryColor: "#333333", fontFamily: "Helvetica" },
      defaultBlocks: [],
      fields,
      sourceType: uploadData?.type ?? "pdf",
      templateHTML: uploadData?.templateHTML,
    });

    sessionStorage.removeItem("template-editor-data");
    router.push("/templates");
  };

  if (!uploadData) {
    return (
      <div className="min-h-screen bg-rocket-surface flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-rocket-red border-t-transparent rounded-full" />
      </div>
    );
  }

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
            <span className="text-white text-sm font-bold">Editor de Campos</span>
            <span className="text-rocket-gray text-xs hidden sm:block">— {uploadData.name}</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${uploadData.type === "docx" ? "bg-blue-500/20 text-blue-400" : "bg-orange-500/20 text-orange-400"}`}>
              {uploadData.type}
            </span>
          </div>
          <Link
            href="/templates"
            className="text-rocket-gray-light text-xs hover:text-white transition-colors flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Voltar
          </Link>
        </div>
      </header>

      {/* Legend */}
      <div className="bg-white border-b border-rocket-border px-4 py-2.5">
        <div className="max-w-[1600px] mx-auto flex items-center gap-6 text-xs text-rocket-gray">
          <span className="font-semibold text-rocket-dark">Clique nos trechos para marcar campos editáveis:</span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-amber-200 border border-amber-400 inline-block" />
            Candidato detectado
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-green-200 border border-green-400 inline-block" />
            Campo marcado
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-white border border-rocket-border inline-block" />
            Texto fixo (clique para marcar)
          </span>
        </div>
      </div>

      {error && (
        <div className="max-w-[1600px] mx-auto w-full px-4 pt-3">
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2.5 text-sm text-red-700 flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            {error}
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 max-w-[1600px] mx-auto w-full flex gap-6 px-4 py-6">
        {/* Content blocks */}
        <main className="flex-1 min-w-0">
          <div className="card">
            <div className="card-header">
              <h2 className="text-sm font-bold text-rocket-dark">Conteúdo do Documento</h2>
              <span className="ml-auto text-[10px] text-rocket-gray bg-rocket-surface px-2 py-1 rounded-full">
                {uploadData.lineBlocks.length} linhas
              </span>
            </div>
            <div className="card-body">
              <ContentBlocks
                lineBlocks={uploadData.lineBlocks}
                candidates={uploadData.candidates}
                markedFields={fields}
                onMarkField={(f) => setFields((prev) => [...prev, f])}
                onRemoveField={(id) => setFields((prev) => prev.filter((f) => f.id !== id))}
              />
            </div>
          </div>
        </main>

        {/* Fields sidebar */}
        <aside className="w-72 flex-shrink-0">
          <div className="card sticky top-[80px] max-h-[calc(100vh-100px)] flex flex-col">
            <div className="card-header flex-shrink-0">
              <h3 className="text-sm font-bold text-rocket-dark">Configurar Template</h3>
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <FieldsList
                fields={fields}
                templateName={templateName}
                templateCategory={templateCategory}
                onNameChange={setTemplateName}
                onCategoryChange={setTemplateCategory}
                onRemoveField={(id) => setFields((prev) => prev.filter((f) => f.id !== id))}
                onSave={handleSave}
                isSaving={isSaving}
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
