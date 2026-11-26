# Estabilizacao do ambiente Gradle e JaCoCo

## Diagnostico

Ambiente observado na sessao:

- Java efetivamente usado pelo processo: Temurin 21.0.12.1;
- Gradle Wrapper: 9.5.1;
- `JAVA_HOME` inicial da sessao apontava para JDK 17, embora o `java` do PATH
  fosse Java 21;
- `GRADLE_USER_HOME` inicialmente vazio;
- sem `GRADLE_USER_HOME`, o Wrapper tentou criar lock em `C:\.gradle`;
- cache de validacao: `.gradle-user-home-validation`;
- cache padrao: `C:\Users\jhona\.gradle`;
- acesso HTTPS a `repo.maven.apache.org:443` falhou nesta sessao;
- nao havia processos Java, JavaW ou Gradle ativos durante as verificacoes.

As variaveis `JAVA_HOME` e `GRADLE_USER_HOME` foram ajustadas somente no
processo de validacao; nenhuma variavel global foi modificada.

## AccessDeniedException

O arquivo abaixo existe, possui tamanho valido e pode ser aberto diretamente
pelo PowerShell:

`...\.gradle-user-home-validation\caches\modules-2\files-2.1\com.h2database\h2\2.4.240\...\h2-2.4.240.jar`

O hash SHA-256 foi coletado sem expor credencial. As ACLs permitem leitura ao
usuario. Mesmo assim, o Gradle falhou ao carregar o JAR durante `compileJava`
com `java.nio.file.AccessDeniedException`.

O cache padrao apresentou bloqueio independente no lock do Wrapper:
`C:\Users\jhona\.gradle\wrapper\dists\gradle-9.5.1-bin\...zip.lck`.

Conclusao: o bloqueio e especifico da camada de execucao/sandbox, protecao de
arquivos ou handles do Windows nesta sessao. Nao ha evidencia de JAR invalido,
configuracao Java incorreta ou defeito no Flyway.

## Execucoes controladas

Comando usado:

```powershell
.\gradlew.bat clean test jacocoTestReport jacocoTestCoverageVerification --no-daemon --no-parallel --max-workers=1 --console=plain
```

| Execucao | Cache | Resultado |
|---|---|---|
| 1 | `.gradle-user-home-validation` | BLOCKED em `compileJava`, acesso negado ao JAR H2 |
| 2 | `.gradle-user-home-validation` | BLOCKED em `clean`, nao conseguiu remover `build/tmp/.../jacocoagent.jar` |

Nenhuma execucao controlada chegou a `test` ou gerou novo XML JaCoCo. Nao ha
comparacao valida entre duas execucoes limpas e nao foram fabricados resultados.

## Linha de base conhecida

A ultima execucao serial bem-sucedida anterior permanece a referencia
operacional:

- 244 testes;
- 0 falhas;
- 0 erros;
- 1 ignorado;
- Instructions: 10.191/11.719 = 86,96%;
- Lines: 1.431/1.609 = 88,94%;
- Branches: 736/1.051 = 70,03%;
- JaCoCo: PASS.

Essa linha de base nao foi reproduzida pelo comando `clean` nesta sessao.
Com 1.051 ramos, atingir pelo menos 85% requer 894 ramos cobertos; para ficar
estritamente acima de 85%, sao necessarios 895, ou mais 159 sobre os 736
atuais.

## Flyway

O Flyway continua desabilitado nos perfis existentes e habilitado apenas no
contexto isolado do teste de migration, com H2 em memoria, `ddl-auto=validate`,
`baseline-on-migrate=false` e `clean-disabled=true`. Nenhum banco real foi
acessado e nenhuma migration ou baseline foi aplicado.

## Procedimento reproduzivel recomendado

Executar em um PowerShell normal do Windows, fora da sessao Codex gerenciada:

1. Fechar IDEs, processos Java/Gradle e ferramentas que possam manter arquivos
   `build` ou caches abertos.
2. Usar Java 21 e um `GRADLE_USER_HOME` gravavel pelo usuario, por exemplo o
   cache de validacao já existente.
3. Confirmar que a rede permite Maven Central ou que todos os artefatos estao
   completos no cache.
4. Executar o comando acima duas vezes, copiando cada
   `build/reports/jacoco/test/jacocoTestReport.xml` para fora de `build` apos
   cada sucesso.
5. Comparar os contadores por classe e manter a mesma configuracao nas duas
   execucoes.

Nao e necessario alterar ACLs globalmente, desabilitar antivirus, executar
   como administrador, apagar caches ou modificar o projeto. A acao manual
   necessaria e liberar o acesso normal do usuario aos caches/arquivos de build
   ou executar a validacao fora do ambiente Codex restrito.

## Limites restantes

Sem uma execucao `clean` bem-sucedida, nao e possivel afirmar estabilidade
reproduzivel nem investigar novos deficits por classe. A proxima etapa deve
ser somente repetir esta validacao apos resolver o bloqueio ambiental; testes
adicionais para elevar branches ficam fora deste comando.
