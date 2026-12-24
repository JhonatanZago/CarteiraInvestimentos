# Guia de execução

## Pré-requisitos

- Java 21.
- Gradle Wrapper 9.5.1.
- Node.js/npm compatíveis com `frontend/package.json`.
- Docker Desktop somente para PostgreSQL/Docker Compose.

## Backend local com H2

Na raiz do projeto:

```powershell
$env:AUTH_JWT_SECRET = 'segredo-local-com-pelo-menos-32-caracteres'
.\gradlew.bat bootRun
```

Porta padrão: `8081`.

## JAR executável

```powershell
$env:AUTH_JWT_SECRET = 'segredo-local-com-pelo-menos-32-caracteres'
java -jar .\build\libs\CarteiraInvestimento-0.0.1-SNAPSHOT.jar
```

Para uma demonstração isolada com H2:

```powershell
java -jar .\build\libs\CarteiraInvestimento-0.0.1-SNAPSHOT.jar `
  --server.port=8081 `
  '--spring.datasource.url=jdbc:h2:file:./.ci-local-reports/manual-h2;MODE=PostgreSQL;AUTO_SERVER=TRUE' `
  --spring.datasource.username=sa `
  --spring.datasource.password= `
  --spring.jpa.hibernate.ddl-auto=create `
  --spring.flyway.enabled=false `
  --spring.profiles.active=dev
```

## Frontend

```powershell
cd frontend
npm install
npm start -- --host 127.0.0.1 --port 4200
```

Acesse `http://127.0.0.1:4200`. O proxy Angular existente encaminha `/api/v1`
para `http://127.0.0.1:8081`.

## PostgreSQL/Docker

O `docker-compose.yml` usa PostgreSQL 16, a porta definida por
`POSTGRES_PORT` e o volume nomeado `carteirainvestimento_postgres_data`.
Preencha variáveis locais antes de iniciar:

```powershell
docker compose up -d postgres
```

Não remova volumes existentes e não use credenciais reais em arquivos
versionados. A validação descartável da Etapa 06 usou PostgreSQL 16.15,
Flyway V1 e Hibernate validate.

## Testes e cobertura

```powershell
.\gradlew.bat test
.\gradlew.bat jacocoTestReport jacocoTestCoverageVerification
```

Relatórios: `build/reports/jacoco/test/`.

Frontend:

```powershell
cd frontend
npm test -- --watch=false
npm run build
```

## Configuração externa

As variáveis estão em `.env.example`/`env.exemple` e incluem
`AUTH_JWT_SECRET`, `BRASIL_API_BASE_URL`, `BRAPI_BASE_URL`,
`TWELVE_DATA_BASE_URL`, `TWELVE_DATA_API_KEY`, timeouts HTTP e variáveis de
banco. Nunca registrar tokens, senhas ou cookies nos relatórios.

## Problemas conhecidos

O ambiente Codex pode bloquear locks/native-platform do Gradle e portas
publicadas pelo Docker. Use o JAR executável ou execute a validação PostgreSQL
em PowerShell com Docker Desktop funcional. Não apagar caches indiscriminadamente
nem usar `clean` em bancos ou volumes.
