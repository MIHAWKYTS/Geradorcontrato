## Why

O sistema atual suporta upload de templates genéricos (PDF/DOCX) com marcação manual de campos, mas não oferece nenhum tipo de documento estruturado com identidade visual rica além do modelo Rocket. Usuários externos (como prestadores de serviço autônomos) precisam de um ponto de partida profissional para orçamentos, sem precisar criar ou subir seu próprio modelo.

## What Changes

- Novo template built-in **"Orçamento Profissional"** adicionado à galeria, com identidade visual fixa (cabeçalho teal, tabela de preços, checkboxes de métodos de pagamento)
- Novo formulário especializado `OrcamentoForm` com campos ricos: dados do prestador, número do documento, lista dinâmica de atividades, tabela de itens com cálculo automático, checkboxes de pagamento, condições de contrato
- Novo renderizador PDF `OrcamentoPDF` via `@react-pdf/renderer` reproduzindo a estrutura visual do documento (2 páginas: conteúdo + assinaturas)
- Rota `/fill/[templateId]` atualizada para detectar o tipo `orcamento` e renderizar o formulário e PDF especializado em vez do formulário genérico de campos

## Capabilities

### New Capabilities

- `orcamento-template`: Template built-in de orçamento com formulário estruturado (prestador, documento, atividades, preços, pagamento, condições) e PDF renderizado com layout visual fiel (cabeçalho colorido, tabela, checkboxes simulados, página de assinaturas)

### Modified Capabilities

- `template-gallery`: Novos templates built-in com `templateType` específico devem ser exibidos com badge diferenciado e roteamento para formulário especializado em vez do filler genérico
- `dynamic-form-filler`: A rota `/fill/[templateId]` precisa suportar despacho por tipo — templates com `templateType: 'orcamento'` renderizam `OrcamentoForm` + `OrcamentoPDF` em vez de `DynamicForm` + `FillPDFDocument`

## Impact

- `src/store/templateStore.ts` — novo template `template-orcamento` com campo `templateType: 'orcamento'`
- `src/types/v4-blocks.ts` — adicionar `templateType` à interface `V5ProposalTemplate`
- `src/app/fill/[templateId]/page.tsx` — lógica de despacho por tipo
- `src/components/orcamento/OrcamentoForm.tsx` — novo componente
- `src/components/orcamento/OrcamentoPDF.tsx` — novo componente
- `src/components/templates/TemplateGallery.tsx` — badge/botão para tipo `orcamento`
