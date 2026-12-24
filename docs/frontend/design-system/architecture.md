# Arquitetura

`App -> Providers -> Router -> AppShell -> Page/PremiumPage -> componentes compartilhados`.

Os componentes de apresentação não acessam APIs nem conhecem usuários demonstrativos. APIs e regras permanecem em `core/api` e nas features. Gráficos recebem séries tipadas por props e usam Recharts 3.1.2. Não foi feita movimentação de diretórios para evitar imports concorrentes e regressões.
