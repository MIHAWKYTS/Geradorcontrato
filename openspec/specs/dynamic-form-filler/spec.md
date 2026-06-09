### Requirement: Formulário gerado dinamicamente pelos campos do template
O sistema SHALL gerar um formulário adequado ao tipo do template: para templates genéricos (com `fields`), renderiza o formulário dinâmico existente; para templates com `templateType` especializado, renderiza o formulário especializado correspondente.

#### Scenario: Abrir formulário de template com campos (genérico)
- **WHEN** o usuário acessa `/fill/[templateId]` e o template tem `fields` e não tem `templateType` especializado
- **THEN** o sistema exibe um input para cada `TemplateField` do template, com o `label` como rótulo e o `originalText` como placeholder

#### Scenario: Abrir formulário de template Orçamento
- **WHEN** o usuário acessa `/fill/[templateId]` e o template tem `templateType: 'orcamento'`
- **THEN** o sistema renderiza `OrcamentoForm` com os campos estruturados do orçamento em vez do formulário genérico

#### Scenario: Template sem campos definidos
- **WHEN** o usuário acessa `/fill/[templateId]` e o template não tem campos e não tem `templateType` especializado
- **THEN** o sistema exibe mensagem "Este template não possui campos editáveis" e botão para baixar o PDF padrão

### Requirement: Tipos de input por tipo de campo
O sistema SHALL renderizar o tipo de input adequado para cada tipo de campo.

#### Scenario: Campo tipo text
- **WHEN** o campo tem `type: "text"`
- **THEN** renderiza `<input type="text">`

#### Scenario: Campo tipo date
- **WHEN** o campo tem `type: "date"`
- **THEN** renderiza `<input type="date">` com formatação pt-BR

#### Scenario: Campo tipo currency
- **WHEN** o campo tem `type: "currency"`
- **THEN** renderiza input numérico com formatação `R$ 0,00` automática

#### Scenario: Campo tipo number
- **WHEN** o campo tem `type: "number"`
- **THEN** renderiza `<input type="number">`

### Requirement: Preview ao vivo do documento preenchido
O sistema SHALL exibir em tempo real um preview do documento com os valores preenchidos no lugar dos campos originais.

#### Scenario: Preview atualiza enquanto o usuário digita
- **WHEN** o usuário altera o valor de qualquer campo
- **THEN** o preview lateral atualiza imediatamente, substituindo o `originalText` pelo valor digitado

#### Scenario: Campo vazio no preview
- **WHEN** um campo está vazio
- **THEN** o preview mostra o `originalText` original com destaque visual (ex: fundo amarelo) indicando campo não preenchido

### Requirement: Download do PDF preenchido
O sistema SHALL gerar e disponibilizar o download do PDF com os valores preenchidos.

#### Scenario: Baixar PDF com todos os campos preenchidos
- **WHEN** o usuário clica em "Baixar PDF" e todos os campos estão preenchidos
- **THEN** o sistema gera o PDF via @react-pdf/renderer com os valores substituídos e inicia o download

#### Scenario: Baixar PDF com campos vazios
- **WHEN** o usuário clica em "Baixar PDF" com campos não preenchidos
- **THEN** o PDF é gerado com os campos vazios mantendo o `originalText` como fallback (não bloqueia o download)

### Requirement: Nome do arquivo PDF
O sistema SHALL nomear o arquivo PDF gerado com o nome do template e a data atual.

#### Scenario: Nome do arquivo
- **WHEN** o PDF é gerado
- **THEN** o arquivo é nomeado como `{nome-do-template}_{YYYY-MM-DD}.pdf`
