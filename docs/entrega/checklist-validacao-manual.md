# Checklist de validação manual

Ambiente preparado: H2 descartável, Java 21, backend local em `8081` e
Angular em `4200`. Não usar banco real nem credenciais reais.

## Inicialização

```powershell
$env:AUTH_JWT_SECRET = 'substitua-por-um-segredo-local-com-32-caracteres'
java -jar .\build\libs\CarteiraInvestimento-0.0.1-SNAPSHOT.jar `
  --server.port=8081 `
  '--spring.datasource.url=jdbc:h2:file:./.ci-local-reports/manual-h2;MODE=PostgreSQL;AUTO_SERVER=TRUE' `
  --spring.datasource.username=sa `
  --spring.datasource.password= `
  --spring.jpa.hibernate.ddl-auto=create `
  --spring.flyway.enabled=false `
  --spring.profiles.active=dev
```

Em outro terminal:

```powershell
cd frontend
npm start -- --host 127.0.0.1 --port 4200
```

URLs: `http://127.0.0.1:4200` e backend `http://127.0.0.1:8081`.

## Cenários

| Cenário | Resultado esperado | Resultado | Evidência/observação |
|---|---|---|---|
| Cadastro e login USER | Login concluído | [ ] | |
| Login ADMIN | Login concluído | [ ] | |
| Dashboard | Cards/gráficos carregam | [ ] | |
| Criar carteira | Carteira própria aparece | [ ] | |
| Duas compras do mesmo ativo | Quantidade 20, média R$25 | [ ] | |
| Venda parcial | Saldo reduzido e resultado correto | [ ] | |
| Venda total | Posição zerada, histórico preservado | [ ] | |
| Histórico | Compras/vendas visíveis conforme telas | [ ] | |
| Lucro | Verde | [ ] | |
| Prejuízo | Vermelho | [ ] | |
| Logos | Imagens ou fallback sem quebra | [ ] | |
| Tema claro | Sem clipping/contraste inadequado | [ ] | |
| Tema escuro | Sem clipping/contraste inadequado | [ ] | |
| Responsividade | Layout utilizável em desktop/mobile | [ ] | |
| Administração | Menu somente para ADMIN | [ ] | |
| USER em rota admin | Bloqueio/redirect | [ ] | |
| Cadastro/edição de usuário | Feedback e loading corretos | [ ] | |
| Cadastro/edição de corretora | Validação e feedback corretos | [ ] | |
| Exclusão vinculada | Backend rejeita sem remoção antecipada | [ ] | |
| Revalidação | Resultado real exibido corretamente | [ ] | |
| Logout | Sessão encerrada | [ ] | |

## Postman e revalidação empresarial

Newman/Postman CLI não estavam disponíveis. Execute as três collections no
Postman Desktop após preencher somente variáveis locais. A revalidação deve
ser marcada separadamente como sucesso real do provedor ou falha externa 502;
não usar fixtures como prova do provedor real.

Automação visual de navegador não estava disponível na validação técnica;
este roteiro não deve ser reportado como executado sem preencher os resultados.
