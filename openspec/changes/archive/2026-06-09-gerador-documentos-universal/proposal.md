## Why

O sistema atual tem 4 versões paralelas do mesmo problema (V1 wizard fixo, V3 morto, V4 escondido, Word morto) — ~60% é código morto e inacessível. Nenhuma delas suporta o caso de uso real: qualquer usuário (não só a Rocket) fazer upload do próprio documento, marcar os campos variáveis, e gerar novos PDFs preenchidos sem depender de marcadores especiais no arquivo.

## What Changes

- **BREAKING** Deletar V1 wizard completo: 8 form sections hardcoded Rocket, `proposalStore`, `proposal.ts`, `ProposalPreview`, `PDFDownloadButton` V1, `ProposalDocument`
- **BREAKING** Deletar V3 completo: `/v3`, `DocumentBuilder`, `DynamicPDFDocument`, `v3Store`, `blocks.ts`
- **BREAKING** Deletar página Word (`/word`)
- Redirecionar `/` para `/templates` (galeria como ponto de entrada)
- Adicionar suporte a DOCX na API de upload via mammoth (já instalado)
- Criar editor de campos (`/template-editor`): tela onde o usuário vê o conteúdo extraído e clica para marcar trechos como campos editáveis
- Criar formulário dinâmico (`/fill/[templateId]`): form gerado automaticamente pelos campos marcados no template, com preview ao vivo e download PDF
- Enriquecer tipo `V5ProposalTemplate` com `fields`, `sourceType` e `templateHTML`
- Atualizar galeria (`/templates`): badge de campos, botão "Preencher", aceitar DOCX além de PDF

## Capabilities

### New Capabilities

- `template-upload`: Upload de PDF ou DOCX, extração de conteúdo e detecção automática de candidatos a campo (códigos, valores R$, datas)
- `field-editor`: Tela pós-upload onde o usuário seleciona trechos do documento e os nomeia como campos editáveis do template
- `dynamic-form-filler`: Formulário gerado dinamicamente pelos campos do template, com preview ao vivo e exportação para PDF via @react-pdf/renderer

### Modified Capabilities

- `template-gallery`: Galeria atualizada para suportar templates com campos, mostrar badge de contagem de campos, aceitar DOCX no upload, e navegar para o form de preenchimento

## Impact

- **Deletados**: `src/app/page.tsx` (V1), `src/app/v3/`, `src/app/word/`, `src/components/form/` (8 arquivos), `src/components/preview/`, `src/components/pdf/`, `src/components/v3/`, `src/store/proposalStore.ts`, `src/store/v3Store.ts`, `src/types/proposal.ts`, `src/types/blocks.ts`
- **Novos**: `src/app/template-editor/page.tsx`, `src/app/fill/[templateId]/page.tsx`, `src/components/template-editor/`, `src/components/fill/`
- **Modificados**: `src/app/templates/page.tsx`, `src/components/templates/TemplateGallery.tsx`, `src/app/api/upload-template/route.ts`, `src/store/templateStore.ts`, `src/types/v4-blocks.ts`
- **Mantidos intactos**: `src/app/v4/`, `src/components/v4/`, `src/store/v4Store.ts` (V4 builder para uso interno Rocket)
- **Dependências**: mammoth (já instalado), pdf-parse (já instalado), @react-pdf/renderer (já instalado)
