# Etapa 18 — correção de estilização

## Causa raiz comprovada

Playwright carregou `src/styles.css` com HTTP 200, mas a folha não continha regras `.auth-*`. Os estilos computados antes da correção eram:

- `.auth-card`: `padding: 0px`, fundo transparente.
- `.field`: `height: 27px`, sem borda.
- `.button-primary`: `height: 27px`, sem background.

O React Router, Vite e o import de `src/styles.css` estavam funcionando. A falha era a ausência dos estilos de autenticação, não Tailwind, PostCSS ou o roteamento.

## Correção

Foi criado `frontend-react/src/features/auth/auth.css` e importado em `src/main.tsx`, mantendo CSS global simples e sem introduzir outra biblioteca. O bloco inclui layout responsivo, glass card, tokens Midnight Sapphire, campos, botões, erro, foco, ondas e reduced motion.

## Verificação Chromium

Após a correção:

- Card: `430px`, padding `38px`, background gradient.
- Campo: `48px`, borda `1px solid rgb(53, 70, 106)`.
- Botão: `46px`, background gradient safira.
- Folhas carregadas: 2.
- Teste `login-style-regression.mjs`: aprovado.

O único HTTP 500 observado foi `/api/v1/auth/refresh` sem sessão, comportamento esperado do backend durante a abertura anônima.
