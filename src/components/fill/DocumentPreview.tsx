"use client";

import { TemplateField } from "@/types/v4-blocks";

interface DocumentPreviewProps {
  lineBlocks: { index: number; content: string }[];
  fields: TemplateField[];
  values: Record<string, string>;
  templateHTML?: string;
}

function applyValues(text: string, fields: TemplateField[], values: Record<string, string>): { text: string; filled: boolean } {
  let result = text;
  let filled = false;
  for (const field of fields) {
    const val = values[field.id];
    if (val && result.includes(field.originalText)) {
      result = result.split(field.originalText).join(val);
      filled = true;
    }
  }
  return { text: result, filled };
}

export default function DocumentPreview({ lineBlocks, fields, values, templateHTML }: DocumentPreviewProps) {
  // If we have HTML from a DOCX, apply substitutions to it
  if (templateHTML) {
    let html = templateHTML;
    for (const field of fields) {
      const val = values[field.id];
      if (val) {
        html = html.split(field.originalText).join(`<mark style="background:#fef08a;padding:0 2px;border-radius:2px">${val}</mark>`);
      } else {
        html = html.split(field.originalText).join(`<span style="background:#fee2e2;padding:0 2px;border-radius:2px;color:#dc2626">${field.originalText}</span>`);
      }
    }
    return (
      <div
        className="prose prose-sm max-w-none text-rocket-dark text-sm leading-relaxed"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // Plain text blocks preview
  return (
    <div className="space-y-1 text-sm text-rocket-dark font-mono leading-relaxed">
      {lineBlocks.map((block) => {
        const { text, filled } = applyValues(block.content, fields, values);
        const hasEmptyField = fields.some(
          (f) => block.content.includes(f.originalText) && !values[f.id]
        );

        return (
          <p
            key={block.index}
            className={`px-1 py-0.5 rounded transition-colors ${hasEmptyField ? "bg-red-50" : filled ? "bg-yellow-50" : ""}`}
          >
            {text}
          </p>
        );
      })}
    </div>
  );
}
