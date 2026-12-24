# Matriz de funcionalidades — Angular x React

Classificação baseada em inspeção estática, contratos do backend e execução não autenticada. `COMPLETA` significa que a superfície e o fluxo foram encontrados no React; não significa aprovação de integração autenticada.

| Funcionalidade | Angular anterior | React atual | Contrato/endpoint observado | Status | Evidência/pendência |
|---|---|---|---|---|---|
| Login | formulário e sessão | `AuthPages.tsx` + `auth-session.tsx` | `POST /api/v1/auth/login` | PARCIAL | Captura pública; login real não executado |
| Cadastro | formulário e validações | presente | `POST /api/v1/auth/cadastro` | PARCIAL | Captura pública; integração não autenticada |
| Refresh/logout/me | serviços de sessão | presente no client | `/auth/refresh`, `/auth/logout`, `/auth/me` | PARCIAL | refresh sem sessão retorna 400 |
| Recuperação de senha | fluxo Angular | páginas React presentes | `/auth/esqueci-minha-senha`, `/auth/redefinir-senha` | PARCIAL | não validado com token real |
| Dashboard | indicadores, evolução, alocação, atividade | `DashboardPage.tsx` | `/dashboard/carteiras/{id}`, `/mercado/indicadores`, `/carteiras/{id}/evolucao` | PARCIAL | dependente de sessão; busca/notificações não evidenciadas |
| Carteiras | CRUD e seleção | CRUD em `ResourcePages.tsx` | `/carteiras` e `/{id}` | PARCIAL | UI encontrada; detalhes e paridade completa pendentes |
| Posições/compras | tabela paginada, criar/editar/remover | criação/CRUD de posições | `/carteiras/{id}/posicoes` | PARCIAL | rota `/compras` é provisória; compra dedicada ausente |
| Ativos | consulta, filtros, ações administrativas, histórico | listagem e ações parciais | `/acoes`, refresh/revalidação e `/historico` | PARCIAL | edição/filtros e ações completas não comprovados |
| Vendas | simulação, venda parcial/total e confirmação | formulário de venda | `/carteiras/{id}/vendas` e endpoints de venda | PARCIAL | simulação, gráficos e multi-moeda não comprovados |
| Histórico de ativo | tabela/detalhes por ativo | rota `/historico/:acaoId` | histórico de `/acoes` | COMPLETA | componente e contrato encontrados; execução autenticada pendente |
| Histórico agregado | registros e filtros | `EmptyPage` em `/historico` | não identificado no React como fluxo equivalente | AUSENTE | página provisória no React |
| Proventos | visualização | `EmptyPage` em `/proventos` | `/carteiras/{id}/proventos` | AUSENTE | endpoint existe, tela não migrada |
| Corretoras | CRUD administrativo | tela compartilhada parcial | `/corretoras` e revalidação | PARCIAL | editar/lookup/paginação e paridade pendentes |
| Administração de usuários | CRUD, status, perfil e senha | CRUD/status parcial | `/admin/usuarios` | PARCIAL | mudança de senha não conectada na tela atual |
| Administração de corretoras | CRUD e revalidação | reaproveita tela de corretoras | `/admin/corretoras` | PARCIAL | campos e operações administrativas precisam ser comparados |
| Minha Conta | perfil/preferências | `EmptyPage` em `/conta` | `/auth/me` e contratos relacionados | AUSENTE | página provisória |
| Busca global | busca Angular em ativos, carteiras e corretoras | não encontrada no React | múltiplos GETs | AUSENTE | sem controle/handler equivalente evidenciado |
| Notificações | componente no layout Angular | não encontrada no React | contrato não identificado | AUSENTE | precisa confirmar backend antes de implementar |
| Tema | serviço Angular | `ThemeProvider`, persistência e transição | localStorage `ci-theme` | COM DEFEITO | mecanismo existe; cascata visual diverge |
| Logout e RBAC | guardas e permissões | guards e admin routes | sessão/JWT e RBAC existentes | PARCIAL | guard redireciona; usuário autorizado não testado |

Resumo da contagem desta matriz: 1 completa, 12 parciais, 4 ausentes, 1 com defeito e 0 bloqueadas por contrato. O status `PARCIAL` inclui tudo que foi encontrado no código mas não pôde ser validado com sessão real; não deve ser tratado como aprovação.

## Contratos backend localizados

- Auth: `/api/v1/auth/cadastro`, `login`, `refresh`, `logout`, `me`, `esqueci-minha-senha`, `redefinir-senha`.
- Dashboard/insights: `/api/v1/dashboard/carteiras/{carteiraId}`, `/api/v1/mercado/indicadores`, `/api/v1/carteiras/{id}/evolucao`, `/proventos`, `/analise-moedas`.
- Carteiras/posições/vendas: `/api/v1/carteiras` e sub-recursos `posicoes` e `vendas`.
- Ativos: `/api/v1/acoes`, detalhe/ticker, histórico, refresh, revalidação e exclusão administrativa.
- Corretoras: `/api/v1/corretoras`, detalhe/CNPJ e revalidação empresarial.
- Administração: `/api/v1/admin/usuarios`, incluindo criação, atualização, status e senha.

Os contratos foram apenas lidos. Nenhum endpoint foi alterado ou chamado para mutação.
