# Roteiro de apresentação

## 1. Contexto

O CarteiraInvestimento centraliza carteiras, posições, compras, vendas,
resultados e administração segura de usuários e corretoras.

## 2. Demonstração sugerida

1. Apresentar a arquitetura Angular + Spring Boot + JPA/Hibernate.
2. Cadastrar e autenticar um USER com JWT.
3. Mostrar dashboard e carteira própria.
4. Registrar duas compras do mesmo ativo: 10 a R$20 e 10 a R$30.
5. Demonstrar quantidade 20 e preço médio R$25.
6. Fazer venda parcial com lucro, venda com prejuízo e venda total.
7. Mostrar histórico e resultado realizado acumulado de R$175 sobre R$675 recebidos.
8. Fazer logout e entrar como ADMIN.
9. Mostrar usuários, corretoras, edição, CNPJ preservado e proteção de exclusão vinculada.
10. Demonstrar USER bloqueado em operações administrativas.
11. Mostrar PostgreSQL 16.15, Flyway V1, Hibernate validate e histórico de migration.
12. Mostrar 337 testes backend, 74 testes Angular e o relatório JaCoCo.
13. Mostrar OpenSpec: auditoria 32/32 e administração 15/15.

## 3. Limitações a declarar

Postman/Newman não foi executado neste ambiente. A revalidação real do
provedor empresarial permanece pendente; a validação interna usa fixtures.
A validação visual deve ser apresentada como confirmada pelo usuário, sem
atribuir evidência automatizada a cenários não capturados.

## 4. Conclusão

Destacar que as regras financeiras, JWT/RBAC, ownership, migration, cobertura
e testes foram preservados e comprovados nos artefatos registrados.
