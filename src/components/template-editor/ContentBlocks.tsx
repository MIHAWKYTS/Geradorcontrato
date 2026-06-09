"use client";

import { useState } from "react";
import { CandidateField, TemplateField } from "@/types/v4-blocks";

interface LineBlock {
  index: number;
  content: string;
}

interface ContentBlocksProps {
  lineBlocks: LineBlock[];
  candidates: CandidateField[];
  markedFields: TemplateField[];
  onMarkField: (field: TemplateField) => void;
  onRemoveField: (id: string) => void;
}

const CANDIDATE_TYPE_TO_FIELD_TYPE: Record<CandidateField["type"], TemplateField["type"]> = {
  code: "text",
  currency: "currency",
  date: "date",
  text: "text",
};

interface PopoverState {
  blockIndex: number;
  text: string;
  defaultType: TemplateField["type"];
  x: number;
  y: number;
}

export default function ContentBlocks({
  lineBlocks,
  candidates,
  markedFields,
  onMarkField,
  onRemoveField,
}: ContentBlocksProps) {
  const [popover, setPopover] = useState<PopoverState | null>(null);
  const [labelInput, setLabelInput] = useState("");
  const [typeInput, setTypeInput] = useState<TemplateField["type"]>("text");

  const candidateMap = new Map(candidates.map((c) => [c.originalText, c]));
  const markedTexts = new Set(markedFields.map((f) => f.originalText));

  const handleBlockClick = (block: LineBlock, e: React.MouseEvent) => {
    if (markedTexts.has(block.content)) {
      const field = markedFields.find((f) => f.originalText === block.content);
      if (field) onRemoveField(field.id);
      return;
    }

    const candidate = candidateMap.get(block.content);
    const defaultType: TemplateField["type"] = candidate
      ? CANDIDATE_TYPE_TO_FIELD_TYPE[candidate.type]
      : "text";

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setPopover({
      blockIndex: block.index,
      text: block.content,
      defaultType,
      x: rect.left,
      y: rect.bottom + window.scrollY + 4,
    });
    setLabelInput("");
    setTypeInput(defaultType);
  };

  const handleConfirm = () => {
    if (!popover || !labelInput.trim()) return;
    onMarkField({
      id: crypto.randomUUID(),
      name: labelInput.trim().toLowerCase().replace(/\s+/g, "_"),
      label: labelInput.trim(),
      originalText: popover.text,
      type: typeInput,
    });
    setPopover(null);
    setLabelInput("");
  };

  const getBlockStyle = (content: string) => {
    if (markedTexts.has(content)) return "bg-green-50 border-green-400 text-green-800";
    if (candidateMap.has(content)) return "bg-amber-50 border-amber-300 text-amber-800";
    return "bg-white border-rocket-border text-rocket-dark hover:border-rocket-red/40 hover:bg-rocket-surface";
  };

  return (
    <div className="relative">
      <div className="space-y-1.5">
        {lineBlocks.map((block) => {
          const isMarked = markedTexts.has(block.content);
          const isCandidate = candidateMap.has(block.content);

          return (
            <button
              key={block.index}
              type="button"
              onClick={(e) => handleBlockClick(block, e)}
              className={`w-full text-left px-4 py-2.5 rounded-lg border-2 text-sm transition-all duration-150 cursor-pointer group relative ${getBlockStyle(block.content)}`}
            >
              <span className="pr-16">{block.content}</span>

              {isMarked && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                  ✓ campo
                </span>
              )}
              {!isMarked && isCandidate && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  + marcar
                </span>
              )}
              {!isMarked && !isCandidate && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-rocket-gray px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  + campo
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Popover para nomear campo */}
      {popover && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setPopover(null)}
          />
          <div
            className="fixed z-50 w-80 bg-white border border-rocket-border rounded-xl shadow-xl p-4"
            style={{ top: Math.min(popover.y, window.innerHeight - 200), left: Math.max(8, Math.min(popover.x, window.innerWidth - 340)) }}
          >
            <p className="text-xs font-bold text-rocket-dark mb-1">Nomear campo</p>
            <p className="text-[10px] text-rocket-gray font-mono bg-rocket-surface rounded px-2 py-1 mb-3 truncate">
              {popover.text}
            </p>

            <input
              autoFocus
              type="text"
              placeholder="Ex: Nome do Cliente"
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleConfirm(); if (e.key === "Escape") setPopover(null); }}
              className="w-full px-3 py-2 rounded-lg border border-rocket-border text-sm outline-none focus:border-rocket-dark focus:ring-1 focus:ring-rocket-dark mb-3"
            />

            <div className="mb-3">
              <p className="text-xs text-rocket-gray mb-1.5">Tipo do campo</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(["text", "currency", "date", "number"] as TemplateField["type"][]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeInput(t)}
                    className={`px-2 py-1.5 rounded-lg text-xs font-medium border-2 transition-all ${typeInput === t ? "border-rocket-red bg-rocket-red/5 text-rocket-red" : "border-rocket-border bg-white text-rocket-gray hover:border-rocket-red/30"}`}
                  >
                    {t === "text" ? "Texto" : t === "currency" ? "Valor R$" : t === "date" ? "Data" : "Número"}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setPopover(null)}
                className="flex-1 py-2 rounded-lg border border-rocket-border text-sm text-rocket-gray hover:bg-rocket-surface transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirm}
                disabled={!labelInput.trim()}
                className="flex-1 py-2 rounded-lg bg-rocket-red text-white text-sm font-bold hover:bg-red-700 transition-colors disabled:opacity-40"
              >
                Confirmar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
