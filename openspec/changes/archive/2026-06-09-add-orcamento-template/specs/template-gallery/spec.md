## MODIFIED Requirements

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
