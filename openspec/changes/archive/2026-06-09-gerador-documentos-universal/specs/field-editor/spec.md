## ADDED Requirements

### Requirement: Exibição do conteúdo extraído em blocos clicáveis
O sistema SHALL exibir o conteúdo do documento enviado como uma lista de blocos de texto, onde cada bloco representa um parágrafo, título ou item da tabela.

#### Scenario: Conteúdo exibido após upload
- **WHEN** o upload é concluído com sucesso
- **THEN** o editor de campos exibe os blocos do documento em ordem, com os candidatos detectados pré-destacados visualmente

#### Scenario: Candidatos pré-selecionados
- **WHEN** a API retorna candidatos detectados automaticamente
- **THEN** esses trechos aparecem com destaque visual (borda colorida) indicando que são campos sugeridos

### Requirement: Seleção de trecho como campo editável
O sistema SHALL permitir que o usuário clique em qualquer bloco de texto e o marque como campo editável do template.

#### Scenario: Clicar em bloco para marcar como campo
- **WHEN** o usuário clica em um bloco de texto
- **THEN** abre um popover/inline input para o usuário digitar o nome (label) do campo (ex: "Número do Orçamento")

#### Scenario: Confirmar campo marcado
- **WHEN** o usuário digita o label e confirma
- **THEN** o bloco fica visualmente marcado como campo e aparece na lista lateral de "Campos do Template"

#### Scenario: Desmarcar campo
- **WHEN** o usuário clica no botão de remover ao lado de um campo já marcado
- **THEN** o campo é removido da lista e o bloco volta ao estado normal

### Requirement: Listagem lateral de campos definidos
O sistema SHALL exibir em painel lateral a lista de todos os campos marcados, com seu label e o texto original que representam.

#### Scenario: Lista vazia no início
- **WHEN** o editor é aberto e nenhum campo foi marcado ainda
- **THEN** o painel lateral mostra mensagem "Nenhum campo definido ainda. Clique em um trecho do documento para marcar."

#### Scenario: Lista com campos marcados
- **WHEN** o usuário marcou um ou mais campos
- **THEN** o painel lateral lista cada campo com: label, texto original (originalText) e botão de remover

### Requirement: Salvar template com campos
O sistema SHALL permitir salvar o template na galeria com os campos definidos.

#### Scenario: Salvar template com pelo menos um campo
- **WHEN** o usuário clica em "Salvar Template" com pelo menos um campo marcado e um nome para o template
- **THEN** o template é salvo na `templateStore` com `fields`, `sourceType` e `templateHTML` (se DOCX) e o usuário é redirecionado para `/templates`

#### Scenario: Tentar salvar sem campos
- **WHEN** o usuário clica em "Salvar Template" sem ter marcado nenhum campo
- **THEN** o sistema exibe aviso "Marque pelo menos um campo para criar o template"

#### Scenario: Tentar salvar sem nome
- **WHEN** o usuário tenta salvar sem preencher o nome do template
- **THEN** o sistema exibe aviso "Dê um nome para o template"
