## Context

O projeto tem 4 implementações paralelas (V1, V3, V4, Word) do mesmo problema, mas apenas V4 e a Galeria de Templates estão acessíveis. O V4 (ProposalBuilder com drag-drop) é sólido e será mantido para construção manual de documentos Rocket. O gap real é a falta de um fluxo "template-first" para usuários externos: upload do próprio documento → marcar campos → preencher → PDF.

Stack: Next.js 14 App Router, Zustand (persist no localStorage), Tailwind, @react-pdf/renderer, mammoth, pdf-parse, dnd-kit.

## Goals / Non-Goals

**Goals:**
- Remover todo código morto (V1, V3, Word) sem quebrar o que funciona (V4, galeria)
- Criar fluxo de upload → extração → marcar campos → salvar template
- Criar formulário dinâmico gerado pelos campos do template → PDF
- Sistema servir qualquer usuário, não só a Rocket
- Detecção automática de candidatos a campo (heurística, sem IA)

**Non-Goals:**
- Reprodução pixel-perfect do layout do PDF original no output (layout será reconstruído)
- OCR para PDFs escaneados/imagem
- Autenticação ou multiusuário
- Edição do estilo visual no formulário de preenchimento (isso fica no V4 builder)

## Decisions

### D1: Remover V1/V3/Word, manter V4 builder intacto

V4 (`/v4`, `ProposalBuilder`, `V4DynamicPDF`, `v4Store`, `v4-blocks.ts`) é a peça mais completa. Remover V1/V3/Word elimina ~60% do código sem afetar funcionalidade acessível. A rota `/` passa a redirecionar para `/templates`.

**Alternativa descartada:** Manter V1 como "modo simples" — redundante com o novo form dinâmico, e hardcoded demais para uso genérico.

### D2: Fluxo em duas etapas separadas (editor de campos ≠ formulário de preenchimento)

- **Etapa 1** (`/template-editor`): Ocorre uma vez — o criador do template faz upload, vê o conteúdo extraído e marca os campos. Salva na `templateStore`.
- **Etapa 2** (`/fill/[templateId]`): Ocorre toda vez que o template é usado — abre form com os campos já definidos, preenche, gera PDF.

**Alternativa descartada:** Tudo em uma tela só — confunde quem está "definindo" o template com quem está "usando" o template.

### D3: Extração e representação do conteúdo

**DOCX via mammoth:** `mammoth.extractRawText()` para extração e `mammoth.convertToHtml()` para preservar estrutura (negrito, listas, tabelas). O HTML é armazenado no template (`templateHTML`) e usado para o preview no form de preenchimento.

**PDF via pdf-parse:** Retorna texto corrido. Será quebrado em blocos por heurística de parágrafos (como já funciona hoje). Não preserva layout visual — o PDF gerado será reconstruído via @react-pdf/renderer com os dados preenchidos.

**Candidatos a campo** — detecção heurística no servidor:
```
Código:   /\b[A-Z]{2,}\.\d{3,}\b/          → OR.0120, NF.001
Valor:    /R\$\s*[\d.,]+/                   → R$ 380,00
Data:     /\d{1,2}\/\d{2}\/\d{4}|de \w+ de \d{4}/
Nome próprio: linhas curtas (< 40 chars) capitalizadas após ":" 
```
O cliente vê os candidatos pré-marcados e pode confirmar/desmarcar/adicionar.

### D4: Tipo TemplateField e enriquecimento do template

```typescript
interface TemplateField {
  id: string;
  name: string;        // ex: "numero_orcamento"
  label: string;       // ex: "Número do Orçamento"
  originalText: string; // ex: "OR.0120"
  type: 'text' | 'number' | 'date' | 'currency';
}

// Adicionado ao V5ProposalTemplate existente:
fields: TemplateField[];
sourceType: 'pdf' | 'docx' | 'built-in';
templateHTML?: string; // HTML do mammoth para DOCX
```

### D5: Geração do PDF de preenchimento

O PDF final é gerado via `@react-pdf/renderer`. Para templates com `templateHTML` (DOCX), faz-se substituição de `originalText` → valor preenchido no HTML, depois converte para elementos React-PDF via parser simples. Para templates PDF/built-in, reconstrói com blocos.

**Alternativa descartada:** Usar `window.print()` para HTML → PDF fiel ao layout original — depende do browser, sem controle de formatação, não funciona server-side.

### D6: Estado do editor de campos no cliente

O estado temporário do editor de campos (campos marcados antes de salvar) vive em `useState` local no componente, não no Zustand. Só vai para a `templateStore` ao clicar em "Salvar Template". Isso evita estado sujo se o usuário fechar sem salvar.

## Risks / Trade-offs

- **PDF sem layout fiel** → Aceitável: documentado como limitação. DOCX é a via recomendada para preservar estrutura.
- **Heurística de campos pode errar** → Mitigação: candidatos são pré-selecionados mas o usuário confirma. Falsos positivos são deselecionáveis, campos ausentes são adicionáveis manualmente.
- **mammoth pode gerar HTML com tags complexas** → Mitigação: usar `extractRawText` para a lista de blocos clicáveis; `convertToHtml` só para o preview e geração do PDF final.
- **localStorage para templates grandes** → Risco de exceder limite (~5MB) se muitos templates com `templateHTML` forem salvos. Mitigação futura: armazenar só o texto extraído por padrão, HTML opcional.
- **Deleção de V1/V3** → Breaking change, mas nenhuma rota acessível quebra — V1 (`/`) vira redirect, V3 não tinha link, Word não tinha link.

## Migration Plan

1. Deletar código morto (V1, V3, Word) — sem dados de usuário afetados (stores diferentes)
2. Adicionar novos tipos e campos à `templateStore` — retrocompatível (campos `fields`/`sourceType` são opcionais nos templates existentes)
3. Subir novas rotas (`/template-editor`, `/fill/[id]`)
4. Atualizar galeria com novos botões/badges
5. Melhorar API de upload

Rollback: git revert. localStorage dos templates existentes não é afetado pelas novas chaves opcionais.

## Open Questions

- O editor de campos deve viver numa rota própria (`/template-editor`) ou num modal sobre a galeria? → Rota própria é mais espaçosa para documentos longos.
- Para DOCX, o preview no form de preenchimento deve mostrar o HTML original com campos destacados ou um form limpo sem o documento? → A decidir na implementação; sugerido: abas (Form | Preview do documento preenchido).
