# Plano de reconstrução — Etapa 02 em diante

Este plano foi atualizado após a Etapa 02. A unificação estrutural foi implementada; a validação autenticada e a correção visual interna continuam pendentes.

## Ordem segura

1. Consolidar uma matriz de paridade autenticada com fixtures descartáveis e confirmar os endpoints reais.
2. [Concluído parcialmente] Unificar o AppShell sem alterar contratos: background, header, rail/sidebar e providers montados uma única vez. A validação autenticada ainda está bloqueada.
3. Separar tokens estruturais dos cromáticos e remover acoplamento de rota/tema; preservar a referência Midnight Sapphire.
4. Migrar primeiro a tela de Carteiras/posições, depois Ativos, Vendas, Histórico, Proventos, Corretoras, Administração e Minha Conta.
5. Substituir cada `EmptyPage` somente quando a implementação correspondente e seu contrato estiverem confirmados.
6. Validar o dashboard por regiões contra a referência, sem alterar dados financeiros.
7. Validar o tema claro com a mesma árvore e geometria do tema escuro.
8. Executar regressão funcional, Playwright, acessibilidade, typecheck, build, Vitest e quality gates.

## Critérios de aceite por etapa

- Nenhuma mudança em backend, Angular, banco, JWT, RBAC ou contratos.
- Uma alteração lógica por vez, com screenshot e teste direcionado.
- Rotas protegidas testadas em sessão autorizada ou fixture isolada; sem inferir PASS a partir do shell 200.
- Dados financeiros sempre vindos dos contratos reais.
- Mesmas bounding boxes nos temas, tolerância inicial de 1px para componentes estáticos.
- Sem `EmptyPage` onde houver funcionalidade existente recuperável.
- Console, rede, teclado, foco e responsividade sem regressões não explicadas.

## Evidências da Etapa 02

- `.ci-local-reports/frontend-reconstruction/etapa-02/summary.md`
- `.ci-local-reports/frontend-reconstruction/etapa-02/runtime.md`
- `.ci-local-reports/frontend-reconstruction/etapa-02/css-conflicts.md`
- `.ci-local-reports/frontend-reconstruction/etapa-02/geometry.md`

## Bloqueios para iniciar a próxima etapa

- Disponibilizar uma sessão autorizada de teste ou ambiente isolado com dados descartáveis.
- Confirmar se a referência original é exatamente `reference/dashboard.png` (hash registrado acima).
- Definir, com base nos contratos, o escopo de histórico agregado e Minha Conta quando não houver endpoint equivalente.
