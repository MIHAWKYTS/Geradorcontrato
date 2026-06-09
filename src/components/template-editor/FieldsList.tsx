"use client";

import { TemplateField } from "@/types/v4-blocks";
import { X } from "lucide-react";

interface FieldsListProps {
  fields: TemplateField[];
  templateName: string;
  templateCategory: string;
  onNameChange: (name: string) => void;
  onCategoryChange: (cat: string) => void;
  onRemoveField: (id: string) => void;
  onSave: () => void;
  isSaving: boolean;
}

const CATEGORIES = ["Geral", "Vendas", "RH", "Projetos"];

const TYPE_LABELS: Record<TemplateField["type"], string> = {
  text: "Texto",
  number: "Número",
  date: "Data",
  currency: "Valor (R$)",
};

export default function FieldsList({
  fields,
  templateName,
  templateCategory,
  onNameChange,
  onCategoryChange,
  onRemoveField,
  onSave,
  isSaving,
}: FieldsListProps) {
  return (
    <div className="flex flex-col h-full gap-4">
      <div>
        <label className="text-xs font-bold uppercase tracking-widest text-rocket-gray block mb-1.5">
          Nome do Template
        </label>
        <input
          type="text"
          value={templateName}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Ex: Orçamento Artesanal"
          className="w-full px-3 py-2 rounded-lg border border-rocket-border bg-white text-sm text-rocket-dark focus:border-rocket-dark focus:ring-1 focus:ring-rocket-dark outline-none transition-all"
        />
      </div>

      <div>
        <label className="text-xs font-bold uppercase tracking-widest text-rocket-gray block mb-1.5">
          Categoria
        </label>
        <select
          value={templateCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-rocket-border bg-white text-sm text-rocket-dark focus:border-rocket-dark outline-none transition-all"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="border-t border-rocket-border pt-4 flex-1 flex flex-col min-h-0">
        <p className="text-xs font-bold uppercase tracking-widest text-rocket-gray mb-3">
          Campos Marcados ({fields.length})
        </p>

        {fields.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
            <div className="w-10 h-10 rounded-full bg-rocket-surface flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-rocket-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
              </svg>
            </div>
            <p className="text-xs text-rocket-gray leading-relaxed">
              Clique em um trecho do documento para marcá-lo como campo editável
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {fields.map((field) => (
              <div
                key={field.id}
                className="group flex items-start gap-2 p-3 rounded-lg bg-white border border-rocket-border hover:border-rocket-red/30 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-rocket-dark truncate">{field.label}</p>
                  <p className="text-[10px] text-rocket-gray truncate mt-0.5">
                    <span className="font-mono bg-rocket-surface px-1 rounded">{field.originalText}</span>
                  </p>
                  <p className="text-[10px] text-rocket-gray mt-1">{TYPE_LABELS[field.type]}</p>
                </div>
                <button
                  onClick={() => onRemoveField(field.id)}
                  className="flex-shrink-0 p-1 rounded text-rocket-gray hover:text-rocket-red hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={onSave}
        disabled={isSaving}
        className="w-full py-3 bg-rocket-red text-white rounded-xl font-bold text-sm hover:bg-red-700 transition-colors shadow-red disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isSaving ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Salvando...
          </>
        ) : (
          "Salvar Template"
        )}
      </button>
    </div>
  );
}
