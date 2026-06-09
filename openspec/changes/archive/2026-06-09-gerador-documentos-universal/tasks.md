## 1. Limpeza — Remover código morto

- [x] 1.1 Deletar `src/app/v3/` (página V3)
- [x] 1.2 Deletar `src/app/word/` (página Word)
- [x] 1.3 Deletar `src/components/v3/` (DocumentBuilder, DynamicPDFDocument)
- [x] 1.4 Deletar `src/store/v3Store.ts`
- [x] 1.5 Deletar `src/types/blocks.ts`
- [x] 1.6 Deletar `src/components/form/` (8 seções: ClientSection, ProblemSection, SolutionSection, ObjectivesSection, DeliverablesSection, ScheduleSection, InvestmentSection, MetaSection)
- [x] 1.7 Deletar `src/components/preview/ProposalPreview.tsx`
- [x] 1.8 Deletar `src/components/pdf/PDFDownloadButton.tsx` e `ProposalDocument.tsx`
- [x] 1.9 Deletar `src/store/proposalStore.ts`
- [x] 1.10 Deletar `src/types/proposal.ts`
- [x] 1.11 Substituir `src/app/page.tsx` por redirect para `/templates`

## 2. Tipos e Store — Enriquecer o modelo de dados

- [x] 2.1 Adicionar interface `TemplateField` em `src/types/v4-blocks.ts`: `{ id, name, label, originalText, type: 'text'|'number'|'date'|'currency' }`
- [x] 2.2 Adicionar campos `fields?: TemplateField[]`, `sourceType?: 'pdf'|'docx'|'built-in'` e `templateHTML?: string` ao tipo `V5ProposalTemplate` em `src/store/templateStore.ts`
- [x] 2.3 Marcar templates built-in existentes com `sourceType: 'built-in'` e `fields: []`

## 3. API de Upload — Suporte a DOCX e detecção de candidatos

- [x] 3.1 Adicionar handler para `.docx` em `/api/upload-template/route.ts` usando `mammoth.extractRawText()` e `mammoth.convertToHtml()`
- [x] 3.2 Implementar função `detectCandidates(text: string): CandidateField[]` com regex para: códigos (`/\b[A-Z]{2,}\.\d{3,}\b/`), valores (`/R\$\s*[\d.,]+/`), datas (`/\d{1,2}\/\d{2}\/\d{4}/` e `/ de \w+ de \d{4}/`)
- [x] 3.3 Incluir `candidates` na resposta da API para DOCX e PDF
- [x] 3.4 Retornar `templateHTML` na resposta de upload DOCX
- [x] 3.5 Atualizar validação do endpoint para aceitar `.docx` além de `.pdf` e `.json`

## 4. Editor de Campos — Nova página `/template-editor`

- [x] 4.1 Criar `src/app/template-editor/page.tsx` que lê dados do upload via `sessionStorage` (passados pela galeria após upload bem-sucedido)
- [x] 4.2 Criar `src/components/template-editor/ContentBlocks.tsx` — lista de blocos clicáveis do documento extraído
- [x] 4.3 Implementar interação de clique no bloco: exibir popover inline com input para digitar o label do campo
- [x] 4.4 Pré-marcar candidatos detectados automaticamente com destaque visual
- [x] 4.5 Criar `src/components/template-editor/FieldsList.tsx` — painel lateral com campos marcados (label, originalText, botão remover)
- [x] 4.6 Implementar botão "Salvar Template": valida nome e ≥1 campo, salva na `templateStore` e redireciona para `/templates`
- [x] 4.7 Implementar input de nome do template e seleção de categoria no painel lateral

## 5. Formulário Dinâmico — Nova página `/fill/[templateId]`

- [x] 5.1 Criar `src/app/fill/[templateId]/page.tsx` que lê o template da `templateStore` pelo ID
- [x] 5.2 Criar `src/components/fill/DynamicForm.tsx` — renderiza um input por `TemplateField`, com tipo correto (text, date, currency, number)
- [x] 5.3 Implementar formatação automática de currency (máscara `R$ 0,00`) no input de moeda
- [x] 5.4 Criar `src/components/fill/DocumentPreview.tsx` — preview ao vivo substituindo `originalText` pelos valores digitados; campos vazios destacados
- [x] 5.5 Criar `src/components/fill/FillPDFDocument.tsx` — componente @react-pdf/renderer que recebe o template e os valores preenchidos e gera o PDF
- [x] 5.6 Implementar lógica de substituição: percorre os blocos do template, substitui `originalText` pelo valor do campo correspondente
- [x] 5.7 Implementar nome do arquivo PDF: `{nome-template}_{YYYY-MM-DD}.pdf`
- [x] 5.8 Tratar caso de template sem campos: exibir mensagem e botão de download do PDF padrão

## 6. Galeria — Atualizar para suportar o novo fluxo

- [x] 6.1 Atualizar zona de upload em `TemplateGallery.tsx` para aceitar `.docx` além de `.pdf` e `.json`
- [x] 6.2 Após upload de PDF ou DOCX, salvar resultado em `sessionStorage` e redirecionar para `/template-editor` (em vez de adicionar direto na galeria)
- [x] 6.3 Manter fluxo direto de importação JSON sem passar pelo editor de campos
- [x] 6.4 Adicionar badge "N campos" nos cards de templates com `fields.length > 0`
- [x] 6.5 Adicionar botão "Preencher" nos cards com campos — navega para `/fill/[id]`
- [x] 6.6 Manter botão "Usar este Modelo" nos templates sem campos (built-in Rocket → `/v4`)
- [x] 6.7 Adicionar link de volta para `/templates` no header da página V4

## 7. Verificação Final

- [x] 7.1 Verificar que `/` redireciona corretamente para `/templates`
- [x] 7.2 Testar upload de DOCX completo: upload → editor de campos → salvar → preencher → PDF
- [x] 7.3 Testar upload de PDF: upload → editor de campos → salvar → preencher → PDF
- [x] 7.4 Testar fluxo V4 intacto: galeria → template Rocket → `/v4` → PDF
- [x] 7.5 Confirmar que nenhum import de código deletado restou nos arquivos mantidos
- [x] 7.6 Confirmar que `templateStore` carrega corretamente com os novos campos opcionais
