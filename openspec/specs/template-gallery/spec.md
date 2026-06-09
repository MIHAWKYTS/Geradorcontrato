### Requirement: Upload de arquivo na galeria
A galeria SHALL aceitar upload de arquivos `.pdf`, `.json` e agora também `.docx`. Após o upload, o usuário é redirecionado para o editor de campos (`/template-editor`) em vez de adicionar o template diretamente.

#### Scenario: Upload DOCX a partir da galeria
- **WHEN** o usuário arrasta ou seleciona um arquivo `.docx` na zona de upload da galeria
- **THEN** o arquivo é enviado para `/api/upload-template`, e o usuário é redirecionado para `/template-editor` com os dados extraídos

#### Scenario: Upload PDF a partir da galeria
- **WHEN** o usuário arrasta ou seleciona um arquivo `.pdf` na zona de upload da galeria
- **THEN** o arquivo é enviado para `/api/upload-template`, e o usuário é redirecionado para `/template-editor` com os dados extraídos

#### Scenario: Upload JSON (importação direta)
- **WHEN** o usuário seleciona um arquivo `.json` exportado pelo sistema
- **THEN** o template é importado diretamente na galeria sem passar pelo editor de campos (comportamento mantido)

### Requirement: Badge de contagem de campos no card do template
O sistema SHALL exibir no card de cada template a quantidade de campos editáveis definidos.

#### Scenario: Template com campos
- **WHEN** o template tem `fields.length > 0`
- **THEN** o card exibe um badge "N campos" (ex: "3 campos") na miniatura

#### Scenario: Template sem campos (built-in block-based)
- **WHEN** o template não tem `fields` definidos (templates V4 de bloco)
- **THEN** o card não exibe o badge de campos, mas exibe o badge de blocos existente

### Requirement: Botão "Preencher" nos cards de template com campos
O sistema SHALL exibir botão "Preencher" em templates que possuem campos definidos OU que possuem `templateType` especializado, navegando para o formulário dinâmico.

#### Scenario: Clicar em Preencher
- **WHEN** o usuário clica em "Preencher" num template com campos ou com `templateType` especializado
- **THEN** o sistema navega para `/fill/[templateId]`

#### Scenario: Template sem campos usa fluxo V4
- **WHEN** o usuário clica em "Usar este Modelo" num template sem campos e sem `templateType` especializado (built-in Rocket)
- **THEN** o sistema navega para `/v4` com o template carregado (comportamento existente mantido)

#### Scenario: Badge no card de template Orçamento
- **WHEN** o template tem `templateType: 'orcamento'`
- **THEN** o card exibe badge "Orçamento" em destaque, indicando tipo especializado
