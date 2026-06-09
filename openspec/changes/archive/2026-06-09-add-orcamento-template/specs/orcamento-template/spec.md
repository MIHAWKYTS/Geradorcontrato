## ADDED Requirements

### Requirement: Template Orçamento built-in disponível na galeria
O sistema SHALL incluir um template built-in com `templateType: 'orcamento'` registrado no store, visível na galeria de templates.

#### Scenario: Template aparece na galeria
- **WHEN** o usuário acessa `/templates`
- **THEN** o template "Orçamento Profissional" é exibido com badge indicando tipo especializado e botão "Preencher"

### Requirement: Formulário de orçamento com campos estruturados
O sistema SHALL renderizar um formulário com campos específicos do tipo orçamento quando o usuário acessa `/fill/[id]` para o template Orçamento.

#### Scenario: Dados do prestador
- **WHEN** o formulário é carregado
- **THEN** o usuário pode preencher nome da empresa e telefone do prestador

#### Scenario: Dados do documento
- **WHEN** o formulário é carregado
- **THEN** o usuário pode preencher número do orçamento (ex: OR.0120), nome do cliente e data

#### Scenario: Relatório inicial
- **WHEN** o formulário é carregado
- **THEN** o usuário pode inserir um texto livre de relatório inicial

#### Scenario: Lista dinâmica de atividades
- **WHEN** o usuário clica em "+ Adicionar atividade"
- **THEN** uma nova linha de texto é adicionada à lista de atividades
- **WHEN** o usuário clica em remover numa atividade
- **THEN** a linha é removida da lista

#### Scenario: Tabela de itens com cálculo automático
- **WHEN** o usuário preenche descrição, quantidade e valor unitário de um item
- **THEN** o total do item é calculado automaticamente (qtd × unitário) e o total geral é atualizado

#### Scenario: Adicionar e remover itens da tabela
- **WHEN** o usuário clica em "+ Adicionar item"
- **THEN** uma nova linha vazia é adicionada à tabela de itens
- **WHEN** o usuário clica em remover num item
- **THEN** o item é removido e o total é recalculado

#### Scenario: Checkboxes de método de pagamento
- **WHEN** o formulário é carregado
- **THEN** o usuário pode selecionar um ou mais métodos: Pix, Dinheiro, Transferência, Cartão

#### Scenario: Condições de contrato com valor padrão
- **WHEN** o formulário é carregado pela primeira vez
- **THEN** o campo de condições exibe texto padrão ("50% no início, 50% na entrega...")

### Requirement: PDF gerado com layout visual do orçamento
O sistema SHALL gerar um PDF de 2 páginas com layout visual específico via `@react-pdf/renderer`.

#### Scenario: Página 1 — conteúdo do orçamento
- **WHEN** o usuário clica em baixar PDF
- **THEN** a página 1 contém: cabeçalho teal com nome e telefone da empresa, título "Orçamento" e número, seção de relatório inicial, lista de atividades, tabela de preços com total, métodos de pagamento marcados, condições de contrato

#### Scenario: Página 2 — assinaturas
- **WHEN** o PDF é gerado
- **THEN** a página 2 contém duas linhas de assinatura (empresa e cliente), e a data de criação

#### Scenario: Cálculo de total no PDF consistente com o formulário
- **WHEN** o PDF é gerado
- **THEN** o total exibido no PDF é idêntico ao total exibido no formulário

#### Scenario: Nome do arquivo PDF
- **WHEN** o PDF é baixado
- **THEN** o arquivo é nomeado `orcamento_{numero}_{YYYY-MM-DD}.pdf`
