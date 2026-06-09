"use client";

import { Plus, Trash2 } from "lucide-react";

export interface OrcamentoItem {
  id: string;
  descricao: string;
  qtd: number;
  unitario: number;
}

export interface OrcamentoPagamentos {
  pix: boolean;
  dinheiro: boolean;
  transferencia: boolean;
  cartao: boolean;
}

// Identidade visual fixa — extraída do master (orcamento_20260603171000.pdf)
export const MASTER = {
  empresa: "Fios By Marias",
  telefone: "(82) 99670-6617",
  teal: "#00B4B4",
} as const;

export interface OrcamentoData {
  numero: string;
  cliente: string;
  data: string;
  relatorio: string;
  atividades: string[];
  itens: OrcamentoItem[];
  pagamentos: OrcamentoPagamentos;
  condicoes: string;
}

export const ORCAMENTO_DEFAULT: OrcamentoData = {
  numero: "OR.0001",
  cliente: "",
  data: new Date().toLocaleDateString("pt-BR"),
  relatorio: "",
  atividades: [""],
  itens: [{ id: "item-1", descricao: "", qtd: 1, unitario: 0 }],
  pagamentos: { pix: true, dinheiro: false, transferencia: false, cartao: false },
  condicoes: "50% do valor no início do serviço e 50% na entrega. O prazo de execução será combinado após a confirmação do pagamento inicial.",
};

export function calcTotal(itens: OrcamentoItem[]): number {
  return itens.reduce((sum, item) => sum + item.qtd * item.unitario, 0);
}

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const genId = () => Math.random().toString(36).substring(2, 9);

const inputClass = "w-full bg-white border border-rocket-border rounded-lg px-3 py-2 text-sm text-rocket-dark focus:border-rocket-red focus:ring-1 focus:ring-rocket-red outline-none transition-all placeholder-rocket-gray/50";
const labelClass = "block text-xs font-semibold text-rocket-dark mb-1";
const sectionClass = "space-y-3";
const sectionTitleClass = "text-xs font-bold text-rocket-gray uppercase tracking-wider mb-3";

interface Props {
  value: OrcamentoData;
  onChange: (data: OrcamentoData) => void;
}

export default function OrcamentoForm({ value, onChange }: Props) {
  const set = (patch: Partial<OrcamentoData>) => onChange({ ...value, ...patch });

  // ── Atividades ──────────────────────────────────────────────────────────────
  const setAtividade = (idx: number, text: string) => {
    const next = [...value.atividades];
    next[idx] = text;
    set({ atividades: next });
  };
  const addAtividade = () => set({ atividades: [...value.atividades, ""] });
  const removeAtividade = (idx: number) =>
    set({ atividades: value.atividades.filter((_, i) => i !== idx) });

  // ── Itens ───────────────────────────────────────────────────────────────────
  const setItem = (id: string, patch: Partial<OrcamentoItem>) => {
    set({ itens: value.itens.map((it) => (it.id === id ? { ...it, ...patch } : it)) });
  };
  const addItem = () =>
    set({ itens: [...value.itens, { id: genId(), descricao: "", qtd: 1, unitario: 0 }] });
  const removeItem = (id: string) =>
    set({ itens: value.itens.filter((it) => it.id !== id) });

  // ── Pagamentos ──────────────────────────────────────────────────────────────
  const togglePagamento = (key: keyof OrcamentoPagamentos) =>
    set({ pagamentos: { ...value.pagamentos, [key]: !value.pagamentos[key] } });

  const total = calcTotal(value.itens);

  return (
    <div className="space-y-6">
      {/* Identidade do master — somente leitura */}
      <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg" style={{ backgroundColor: `${MASTER.teal}15` }}>
        <div className="w-2 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: MASTER.teal }} />
        <div>
          <p className="text-xs font-bold text-rocket-dark">{MASTER.empresa}</p>
          <p className="text-[11px] text-rocket-gray">{MASTER.telefone}</p>
        </div>
      </div>

      {/* Documento */}
      <div className={sectionClass}>
        <p className={sectionTitleClass}>Documento</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Número</label>
            <input className={inputClass} placeholder="OR.0001" value={value.numero} onChange={(e) => set({ numero: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Data</label>
            <input className={inputClass} placeholder="01/01/2026" value={value.data} onChange={(e) => set({ data: e.target.value })} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Nome do cliente</label>
          <input className={inputClass} placeholder="Nome do cliente" value={value.cliente} onChange={(e) => set({ cliente: e.target.value })} />
        </div>
      </div>

      <div className="border-t border-rocket-border" />

      {/* Relatório Inicial */}
      <div className={sectionClass}>
        <p className={sectionTitleClass}>Relatório Inicial</p>
        <textarea
          className={`${inputClass} resize-none`}
          rows={3}
          placeholder="Descreva o contexto do orçamento..."
          value={value.relatorio}
          onChange={(e) => set({ relatorio: e.target.value })}
        />
      </div>

      <div className="border-t border-rocket-border" />

      {/* Atividades */}
      <div className={sectionClass}>
        <p className={sectionTitleClass}>Descrição das Atividades</p>
        <div className="space-y-2">
          {value.atividades.map((ativ, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-rocket-gray text-sm flex-shrink-0">•</span>
              <input
                className={`${inputClass} flex-1`}
                placeholder={`Atividade ${idx + 1}`}
                value={ativ}
                onChange={(e) => setAtividade(idx, e.target.value)}
              />
              {value.atividades.length > 1 && (
                <button onClick={() => removeAtividade(idx)} className="text-rocket-gray hover:text-red-500 transition-colors flex-shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          onClick={addAtividade}
          className="flex items-center gap-1.5 text-xs text-rocket-gray hover:text-rocket-dark transition-colors mt-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Adicionar atividade
        </button>
      </div>

      <div className="border-t border-rocket-border" />

      {/* Tabela de Preços */}
      <div className={sectionClass}>
        <p className={sectionTitleClass}>Tabela de Preços</p>
        <div className="space-y-2">
          {/* Header */}
          <div className="grid grid-cols-[1fr_48px_80px_24px] gap-1.5 px-1">
            <span className="text-[10px] font-bold text-rocket-gray uppercase">Descrição</span>
            <span className="text-[10px] font-bold text-rocket-gray uppercase text-center">Qtd</span>
            <span className="text-[10px] font-bold text-rocket-gray uppercase text-right">Unitário</span>
            <span />
          </div>
          {value.itens.map((item) => (
            <div key={item.id} className="grid grid-cols-[1fr_48px_80px_24px] gap-1.5 items-center">
              <input
                className={inputClass}
                placeholder="Descrição"
                value={item.descricao}
                onChange={(e) => setItem(item.id, { descricao: e.target.value })}
              />
              <input
                className={`${inputClass} text-center`}
                type="number"
                min={1}
                value={item.qtd}
                onChange={(e) => setItem(item.id, { qtd: Math.max(1, Number(e.target.value)) })}
              />
              <input
                className={`${inputClass} text-right`}
                type="number"
                min={0}
                step={0.01}
                placeholder="0,00"
                value={item.unitario || ""}
                onChange={(e) => setItem(item.id, { unitario: parseFloat(e.target.value) || 0 })}
              />
              {value.itens.length > 1 ? (
                <button onClick={() => removeItem(item.id)} className="text-rocket-gray hover:text-red-500 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : <span />}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={addItem}
            className="flex items-center gap-1.5 text-xs text-rocket-gray hover:text-rocket-dark transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar item
          </button>
          <span className="text-sm font-bold text-rocket-dark">
            Total: R$ {formatBRL(total)}
          </span>
        </div>
      </div>

      <div className="border-t border-rocket-border" />

      {/* Métodos de Pagamento */}
      <div className={sectionClass}>
        <p className={sectionTitleClass}>Métodos de Pagamento</p>
        <div className="flex flex-wrap gap-2">
          {(["pix", "dinheiro", "transferencia", "cartao"] as const).map((key) => (
            <button
              key={key}
              onClick={() => togglePagamento(key)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition-all ${
                value.pagamentos[key]
                  ? "bg-[#00B4B4] border-[#00B4B4] text-white"
                  : "bg-white border-rocket-border text-rocket-gray hover:border-[#00B4B4]/50"
              }`}
            >
              <span className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center flex-shrink-0 ${
                value.pagamentos[key] ? "bg-white border-white" : "border-current"
              }`}>
                {value.pagamentos[key] && (
                  <svg className="w-2.5 h-2.5 text-[#00B4B4]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
              {key === "pix" ? "Pix" : key === "dinheiro" ? "Dinheiro" : key === "transferencia" ? "Transferência" : "Cartão"}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-rocket-border" />

      {/* Condições de Contrato */}
      <div className={sectionClass}>
        <p className={sectionTitleClass}>Condições de Contrato</p>
        <textarea
          className={`${inputClass} resize-none`}
          rows={4}
          value={value.condicoes}
          onChange={(e) => set({ condicoes: e.target.value })}
        />
      </div>
    </div>
  );
}
