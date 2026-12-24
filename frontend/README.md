# Frontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.1.4.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Testes no navegador e cobertura

Na pasta `frontend`, instale as dependências com `npm ci` e o Chromium do Playwright com `npx playwright install chromium`. O builder de testes do Angular usa Vitest em Browser Mode, com o provider Playwright e Chromium; as chamadas de API nos testes são simuladas.

```powershell
npm run test:browser         # Chromium headless
npm run test:browser:headed  # Chromium visível
npm run test:coverage        # Chromium headless, relatório e quality gate
npm run test:ci              # mesmo quality gate
```

A cobertura utiliza `@vitest/coverage-v8`, inclui os arquivos TypeScript de `src` e exige pelo menos 86% em statements, branches, functions e lines. O comando retorna erro se qualquer limite não for atingido. O relatório HTML navegável é gerado em `frontend/coverage/index.html`; no PowerShell, a partir da pasta `frontend`, abra-o com `Start-Process (Resolve-Path 'coverage/index.html')`.

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
