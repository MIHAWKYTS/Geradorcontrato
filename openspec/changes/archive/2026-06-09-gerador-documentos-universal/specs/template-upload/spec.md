## ADDED Requirements

### Requirement: Upload de arquivo DOCX
O sistema SHALL aceitar arquivos `.docx` no endpoint `/api/upload-template`, extrair o conteúdo via mammoth e retornar texto estruturado em blocos e HTML.

#### Scenario: Upload DOCX válido
- **WHEN** o usuário envia um arquivo `.docx` com tamanho ≤ 20MB
- **THEN** a API retorna `{ type: "docx", name, blocks, templateHTML, candidates }` com status 200

#### Scenario: Upload DOCX muito grande
- **WHEN** o usuário envia um arquivo `.docx` com tamanho > 20MB
- **THEN** a API retorna erro 400 com mensagem sobre o limite de tamanho

### Requirement: Upload de arquivo PDF
O sistema SHALL aceitar arquivos `.pdf`, extrair o texto via pdf-parse e retornar blocos estruturados.

#### Scenario: Upload PDF com texto extraível
- **WHEN** o usuário envia um PDF gerado por sistema (com texto real)
- **THEN** a API retorna `{ type: "pdf", name, blocks, candidates }` com status 200

#### Scenario: Upload PDF sem texto
- **WHEN** o usuário envia um PDF escaneado ou sem texto extraível
- **THEN** a API retorna erro 422 com mensagem "PDF sem texto extraível"

### Requirement: Detecção automática de candidatos a campo
O sistema SHALL analisar o conteúdo extraído e retornar uma lista de `candidates` — trechos de texto que provavelmente são campos variáveis — detectados por heurística.

#### Scenario: Detecção de código de documento
- **WHEN** o texto contém um padrão como `OR.0120` ou `NF.001` (letras maiúsculas + ponto + dígitos)
- **THEN** esse trecho é incluído em `candidates` com `type: "code"`

#### Scenario: Detecção de valor monetário
- **WHEN** o texto contém um padrão como `R$ 380,00`
- **THEN** esse trecho é incluído em `candidates` com `type: "currency"`

#### Scenario: Detecção de data
- **WHEN** o texto contém um padrão como `03/06/2026` ou `03 de Junho de 2026`
- **THEN** esse trecho é incluído em `candidates` com `type: "date"`

#### Scenario: Documento sem candidatos detectados
- **WHEN** o conteúdo não contém nenhum padrão reconhecido
- **THEN** `candidates` retorna array vazio e o usuário pode adicionar campos manualmente no editor

### Requirement: Rate limiting no upload
O sistema SHALL limitar uploads a no máximo 10 requisições por minuto por IP.

#### Scenario: Limite excedido
- **WHEN** o mesmo IP faz mais de 10 uploads em 1 minuto
- **THEN** a API retorna erro 429 com mensagem de limite excedido
