# Proposal

## Why

As operações de corretoras ainda estão expostas no recurso geral sem distinguir consulta de administração. Isso permite que usuários autenticados tentem cadastrar, editar, excluir ou revalidar dados de referência usados por operações financeiras.

## What Changes

- Manter consulta autenticada de corretoras para USER e ADMIN.
- Restringir cadastro, edição, exclusão e revalidação empresarial a ADMIN.
- Expor edição administrativa sem alterar CNPJ ou dados financeiros vinculados.
- Preservar a exclusão segura quando existirem posições vinculadas.
- Cobrir autenticação, autorização, validação, duplicidade, inexistência e isolamento.
- Documentar os contratos HTTP para o futuro painel Angular.

## Capabilities

### New Capabilities

- `administrative-broker-management`: operações administrativas seguras sobre corretoras e seus contratos de autorização.

### Modified Capabilities

- `broker-registration`: cadastro e revalidação passam a exigir papel ADMIN; consulta continua disponível a usuários autenticados.
- `investment-platform-api`: contratos de corretoras passam a distinguir operações de consulta e administração.

## Impact

Afeta `CorretoraController`, `CorretoraRegistrationService`, DTOs de corretora e testes de API/serviço. Não altera regras financeiras, autenticação JWT, migrations, dependências ou frontend.
