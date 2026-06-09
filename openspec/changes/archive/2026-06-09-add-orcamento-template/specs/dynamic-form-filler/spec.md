## MODIFIED Requirements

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
