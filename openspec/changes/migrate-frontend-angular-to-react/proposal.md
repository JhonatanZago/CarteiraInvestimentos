# Proposal

## Why

O frontend Angular atual já concentra os contratos de autenticação, permissões, dashboard e operações de investimento, mas a evolução visual e a interação do produto precisam de uma base React moderna sem duplicar ou alterar o backend Spring Boot. A migração deve começar por um marco pequeno e verificável — shell, autenticação real e dashboard real — mantendo o Angular intacto até a aprovação visual, funcional e técnica.

## What Changes

- Criar `frontend-react/` na raiz com React, TypeScript, Vite e React Router.
- Reimplementar no React o App Shell, login, cadastro e dashboard usando os endpoints e modelos existentes em `/api/v1`.
- Preservar cookies, Bearer token, refresh após `401`, logout, guards de autenticação e permissão `ADMIN`.
- Criar matriz de equivalência Angular → React para rotas, serviços, modelos, guards, interceptors e comportamentos do primeiro marco.
- Centralizar tokens visuais Premium Wealth 3.0, com temas claro/escuro, estados de carregamento, vazio e erro, acessibilidade e `prefers-reduced-motion`.
- Incorporar somente componentes React Bits e padrões de transição compatíveis e verificáveis, começando pela superfície glass das tabelas e interações do dashboard.
- Adicionar base de testes Vitest e Playwright para o marco inicial, sem remover ou alterar testes do Angular e do backend.
- Preservar o frontend Angular existente; a troca de infraestrutura para servir React fica fora deste primeiro marco e só ocorrerá após aprovação explícita.

## Capabilities

### New Capabilities

- `react-frontend-shell`: shell React, roteamento, temas, layout responsivo, estados comuns e matriz de equivalência do cliente.
- `react-authentication`: login, cadastro, sessão, refresh, logout, guards e distinção USER/ADMIN com os contratos existentes.
- `react-portfolio-dashboard`: dashboard funcional por carteira, indicadores, posições, gráficos e estados de API sem dados fictícios.

### Modified Capabilities

- Nenhuma regra de negócio ou requisito REST existente será alterado; a mudança é uma nova implementação de cliente que consome os contratos atuais.

## Comando 17 scope extension

This change now includes parity for all existing Angular presentation routes: portfolios, assets, positions, sales, history, brokers, and ADMIN users. The Angular application remains intact as rollback until explicit approval; no backend, REST contract, security, financial rule, database, or Docker serving change is authorized.

## Impact

- Afeta somente novos arquivos em `frontend-react/` e artefatos desta change OpenSpec no primeiro marco.
- Reutiliza os contratos e endpoints já expostos pelo backend; não altera Java, Spring Boot, banco, migrations, JWT, RBAC ou regras financeiras.
- Mantém `frontend/` Angular executável e serve como referência de equivalência e rollback.
- Dependências novas ficam limitadas ao conjunto solicitado e compatível com as versões atuais do Node/TypeScript; versões exatas serão verificadas antes da instalação.
- O zip do protótipo React não foi encontrado no workspace; as referências visuais locais existentes serão usadas até que o arquivo seja disponibilizado.
