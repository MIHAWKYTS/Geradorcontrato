"use client";

import { TemplateField } from "@/types/v4-blocks";

interface DynamicFormProps {
  fields: TemplateField[];
  values: Record<string, string>;
  onChange: (fieldId: string, value: string) => void;
}

function formatCurrency(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  const num = parseInt(digits, 10) / 100;
  return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function DynamicForm({ fields, values, onChange }: DynamicFormProps) {
  if (fields.length === 0) {
    return (
      <p className="text-sm text-rocket-gray text-center py-8">
        Este template não possui campos editáveis definidos.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <div key={field.id}>
          <label className="block text-xs font-bold uppercase tracking-widest text-rocket-gray mb-1.5">
            {field.label}
          </label>

          {field.type === "date" ? (
            <input
              type="date"
              value={values[field.id] || ""}
              onChange={(e) => onChange(field.id, e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-rocket-border bg-white text-sm text-rocket-dark focus:border-rocket-dark focus:ring-1 focus:ring-rocket-dark outline-none transition-all"
            />
          ) : field.type === "currency" ? (
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                placeholder="R$ 0,00"
                value={values[field.id] || ""}
                onChange={(e) => {
                  const formatted = formatCurrency(e.target.value);
                  onChange(field.id, formatted);
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-rocket-border bg-white text-sm text-rocket-dark focus:border-rocket-dark focus:ring-1 focus:ring-rocket-dark outline-none transition-all"
              />
            </div>
          ) : field.type === "number" ? (
            <input
              type="number"
              placeholder={field.originalText}
              value={values[field.id] || ""}
              onChange={(e) => onChange(field.id, e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-rocket-border bg-white text-sm text-rocket-dark focus:border-rocket-dark focus:ring-1 focus:ring-rocket-dark outline-none transition-all"
            />
          ) : (
            <input
              type="text"
              placeholder={field.originalText}
              value={values[field.id] || ""}
              onChange={(e) => onChange(field.id, e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-rocket-border bg-white text-sm text-rocket-dark focus:border-rocket-dark focus:ring-1 focus:ring-rocket-dark outline-none transition-all"
            />
          )}
          <p className="text-[10px] text-rocket-gray mt-1 font-mono">
            original: {field.originalText}
          </p>
        </div>
      ))}
    </div>
  );
}
