# Estratégia de execução segmentada JaCoCo — 82.3

## Situação

Esta tentativa avaliou a execução segmentada solicitada, preservando os artefatos anteriores em `.ci-local-reports/82.3/`. A estratégia não foi promovida a configuração permanente porque a compilação e a execução de testes não ficaram íntegras.

Linha de base válida usada como referência: 298 testes, 0 falhas, 0 erros, 1 ignorado; Instructions 10.862/11.690 (93,13%), Branches 853/1.047 (81,47%) e Lines 1.505/1.605 (93,77%).

## Estratégia avaliada

- Inventário: 62 classes `*Test.java` encontradas em `src/test/java`.
- Compilação: `compileJava` e `compileTestJava` forçados antes dos lotes.
- Lotes: agrupamento por pacote de teste, com selectors `--tests`, execução serial e `max-workers=1`.
- Outputs temporários: binários JUnit, XML, HTML e `.exec` separados por grupo em `.ci-local-reports/82.3/segments/`.
- JaCoCo: init script temporário para apontar cada tarefa `test` a um `.exec` próprio. Nenhuma alteração permanente em `build.gradle` foi feita.

## Resultados comprovados

O init script inicialmente falhou por uso incorreto da API da extensão JaCoCo; esse erro foi corrigido no artefato temporário. Depois disso, os testes não puderam ser considerados uma rodada válida:

1. A recompilação forçada terminou com `AccessDeniedException` no cache local do H2 (`.gradle-user-home-validation/.../h2-2.4.240.jar`).
2. Uma execução sem recompilar expôs `NoClassDefFoundError` para `com.example.carteirainvestimento.domain.StatusValidacaoCorretora` em `CarteiraControllerTest`, apesar de o `.class` existir no diretório de saída. Isso confirma inconsistência de classpath/output, não um resultado de cobertura.
3. Execuções anteriores também falharam ao gravar `build/reports/problems/problems-report.html` com `AccessDeniedException`.
4. O probe de `CarteiraControllerTest` executou 3 testes, todos falhando por falha de carregamento do contexto. Portanto não há lote aprovado nem XML global íntegro nesta rodada.

## Consolidação

Não foi gerado relatório consolidado JaCoCo nesta rodada. Os `.exec` não foram tratados como evidência porque os lotes não foram todos concluídos com código de saída zero e não utilizaram uma compilação comprovadamente estável. Também não houve média ou soma manual de percentuais.

## Quality gate

`build.gradle` não foi alterado. Os limites de 85% não foram promovidos porque a execução consolidada necessária para comprová-los não foi obtida.

## Próximo procedimento reproduzível

1. Encerrar qualquer processo Java/Gradle que possa manter o cache ou `build/reports/problems/problems-report.html` aberto.
2. Executar a compilação forçada em um ambiente com cache Gradle gravável e retornar o código de saída.
3. Confirmar, após a compilação, a presença e o hash de `StatusValidacaoCorretora.class` e das demais classes de produção.
4. Reexecutar os lotes com o init script preservado em `.ci-local-reports/82.3/segment.init.gradle`.
5. Só então consolidar os `.exec` e atualizar o quality gate.

## Classificação final

- Execução segmentada completa: **BLOCKED**.
- Cobertura consolidada: **BLOCKED**.
- Quality gate consolidado: **BLOCKED**.
- Suíte monolítica: não revalidada nesta tentativa; permanece sem aprovação nova.
- Validação limpa: **não executada**, pois a compilação já está bloqueada.

Evidências: `.ci-local-reports/82.3/`, especialmente `recompile.log`, `probe-api-6.log`, `probe-api-5.log`, `probe-api-4.log` e `segment.init.gradle`.
