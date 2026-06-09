## 1. Tipos e Store

- [x] 1.1 Adicionar campo `templateType?: 'orcamento' | 'default'` à interface `V5ProposalTemplate` em `src/store/templateStore.ts`
- [x] 1.2 Adicionar campo `templateType` ao tipo `V5ProposalTemplate` em `src/types/v4-blocks.ts` (se necessário para re-export)
- [x] 1.3 Registrar template built-in `template-orcamento` no array `DEFAULT_TEMPLATES` em `templateStore.ts` com `templateType: 'orcamento'`, `sourceType: 'built-in'`, `fields: []`, e `visualIdentity` teal

## 2. Componente OrcamentoForm

- [x] 2.1 Criar `src/components/orcamento/OrcamentoForm.tsx` com interface `OrcamentoData` (empresa, telefone, numero, cliente, data, relatorio, atividades, itens, pagamentos, condicoes)
- [x] 2.2 Implementar seção "Prestador" (campos nome da empresa e telefone)
- [x] 2.3 Implementar seção "Documento" (número OR.XXXX, nome do cliente, data)
- [x] 2.4 Implementar seção "Relatório Inicial" (textarea livre)
- [x] 2.5 Implementar seção "Descrição das Atividades" com lista dinâmica (add/remove por item)
- [x] 2.6 Implementar seção "Tabela de Preços" com linhas dinâmicas (descricao, qtd, unitario) e cálculo de total automático via função `calcTotal` pura
- [x] 2.7 Implementar seção "Métodos de Pagamento" com checkboxes (Pix, Dinheiro, Transferência, Cartão)
- [x] 2.8 Implementar seção "Condições de Contrato" com textarea pré-preenchida com texto padrão
- [x] 2.9 `OrcamentoForm` expõe `value: OrcamentoData` e `onChange: (data: OrcamentoData) => void` como props (estado gerenciado pelo pai)

## 3. Componente OrcamentoPDF

- [x] 3.1 Criar `src/components/orcamento/OrcamentoPDF.tsx` com `Document` do `@react-pdf/renderer` recebendo `OrcamentoData` como prop
- [x] 3.2 Implementar Página 1: cabeçalho `View` com `backgroundColor: '#00B4B4'`, nome da empresa (Text grande, branco), telefone (Text pequeno, branco)
- [x] 3.3 Implementar bloco do título: "Orçamento" centralizado + número OR.XXXX
- [x] 3.4 Implementar seção "Relatório Inicial" com ícone `▸` e texto
- [x] 3.5 Implementar seção "Descrição das Atividades" com bullets (`•`) para cada item da lista
- [x] 3.6 Implementar tabela de preços: colunas (Descrição, Qtd, Unitário, Total) com bordas via `borderBottomWidth`, linha de total geral usando função `calcTotal` importada de `OrcamentoForm`
- [x] 3.7 Implementar seção "Métodos de Pagamento": checkbox simulado (`View` 10×10 com borda, preenchimento condicional) + `Text` com nome do método
- [x] 3.8 Implementar seção "Condições de Contrato" com texto
- [x] 3.9 Implementar Página 2: duas colunas de assinatura (empresa e cliente) com linha via `borderBottomWidth: 1`, e data de criação no rodapé

## 4. Integração no Fill Page

- [x] 4.1 Importar `OrcamentoForm` e `OrcamentoPDF` em `src/app/fill/[templateId]/page.tsx`
- [x] 4.2 Adicionar estado local `orcamentoData: OrcamentoData` com valores iniciais padrão no fill page
- [x] 4.3 Implementar branch de despacho: se `template.templateType === 'orcamento'`, renderizar `OrcamentoForm` + `PDFDownloadLink` com `OrcamentoPDF`; senão, manter comportamento atual
- [x] 4.4 Configurar nome do arquivo PDF baixado como `orcamento_{numero}_{YYYY-MM-DD}.pdf`

## 5. Galeria — Badge e Botão

- [x] 5.1 Atualizar `src/components/templates/TemplateGallery.tsx`: exibir badge "Orçamento" (cor teal) no card quando `template.templateType === 'orcamento'`
- [x] 5.2 Garantir que o botão "Preencher" apareça para templates com `templateType === 'orcamento'` (mesmo sem `fields.length > 0`)
