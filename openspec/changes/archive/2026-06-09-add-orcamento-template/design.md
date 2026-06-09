## Context

O sistema tem dois modos de preencher documentos: (1) templates genéricos onde o usuário marca campos manualmente após upload, e (2) templates built-in do Rocket que usam blocos drag-drop no editor V4. Nenhum dos dois produz documentos com layout visual rico para prestadores externos (tabelas, checkboxes, cabeçalho colorido). A decisão de exploração fixou identidade visual não-configurável (Thread A / Opção A): o visual teal/branco é parte do template, não parametrizável pelo usuário.

## Goals / Non-Goals

**Goals:**
- Template "Orçamento Profissional" built-in na galeria com formulário especializado
- PDF com layout visual fiel: cabeçalho teal, tabela de preços, checkboxes, página de assinaturas
- Formulário com campos ricos: lista dinâmica de atividades, tabela de itens editável, checkboxes de método de pagamento
- A rota `/fill/[templateId]` despacha para formulário+PDF especializado baseado em `templateType`

**Non-Goals:**
- Logo configurável pelo usuário (identidade visual fixa)
- Numeração automática OR.XXXX (usuário digita manualmente)
- Outros tipos de documento especializados (Recibo, Contrato) neste escopo
- Persistência dos orçamentos preenchidos (só gera PDF, não salva)

## Decisions

### D1 — Campo `templateType` no V5ProposalTemplate
Adicionar `templateType?: 'orcamento' | 'default'` a `V5ProposalTemplate` e ao tipo em `v4-blocks.ts`. O template built-in recebe `templateType: 'orcamento'`. A rota `/fill/[templateId]` lê esse campo para despachar.

**Alternativa considerada:** Criar uma rota separada `/orcamento/[templateId]`. Rejeitada porque fragmenta a navegação — `/fill/[id]` já é o ponto de entrada para todos os templates.

### D2 — Despacho por tipo no fill page
```
if (template.templateType === 'orcamento') {
  render <OrcamentoForm> + <OrcamentoPDF>
} else {
  render <DynamicForm> + <FillPDFDocument>  // comportamento atual
}
```
Cada branch tem seu próprio estado local (não compartilhado). O formulário Orçamento usa um estado local rico (linhas da tabela, checkboxes, lista de atividades) que não caberia no modelo genérico `Record<string, string>` do filler atual.

### D3 — Estado do OrcamentoForm
O formulário Orçamento usa `useState` local com um objeto tipado `OrcamentoData`:
```typescript
interface OrcamentoData {
  empresa: string;
  telefone: string;
  numero: string;          // ex: "OR.0120"
  cliente: string;
  data: string;
  relatorio: string;
  atividades: string[];
  itens: { descricao: string; qtd: number; unitario: number }[];
  pagamentos: { pix: boolean; dinheiro: boolean; transferencia: boolean; cartao: boolean };
  condicoes: string;
}
```
Não usa Zustand — o preenchimento é efêmero, não precisa persistir entre sessões.

### D4 — Renderização PDF com @react-pdf/renderer
`@react-pdf/renderer` não suporta HTML nem CSS gradientes. Abordagens:
- **Cabeçalho**: `View` com `backgroundColor: '#00B4B4'` (teal), `Text` para nome/telefone/número
- **Checkboxes**: `View` com `borderWidth: 1` + preenchimento `backgroundColor` condicional
- **Tabela**: `View` com `flexDirection: 'row'` para colunas, `borderBottom` para linhas
- **Ícones de seção**: Unicode symbols (`📋` não funciona bem — usar `■` ou `▸` como Text)
- **Página de assinaturas**: Segunda Page separada com linhas via `borderBottomWidth: 1`

### D5 — Componentes criados
```
src/components/orcamento/
  OrcamentoForm.tsx     ← formulário + estado local OrcamentoData
  OrcamentoPDF.tsx      ← Document @react-pdf com 2 páginas
```
O fill page importa condicionalmente. O `PDFDownloadLink` fica no fill page para não duplicar lógica de download.

## Risks / Trade-offs

- **@react-pdf unicode**: Símbolos especiais podem não renderizar em todas as fontes. Mitigação: usar apenas ASCII/Latin e caracteres testados, ou registrar fonte que os suporte.
- **Cálculo de totais no PDF**: O PDF é gerado a partir dos dados do estado — se o formulário calcular o total de forma diferente do PDF, haverá inconsistência. Mitigação: extrair função `calcTotal(itens)` pura, usada em ambos.
- **Layout teal fixo**: Se o usuário quiser adaptar para outra empresa com cores diferentes, precisa fazer upload do próprio PDF (fluxo genérico existente). Isso é intencional.
