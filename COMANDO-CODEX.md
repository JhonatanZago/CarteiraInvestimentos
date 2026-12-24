# COMANDO 16 — Midnight Sapphire: migração React e validação visual iterativa

## Missão e limites
Implementar o frontend React funcional do CarteiraInvestimento, reproduzindo a imagem oficial `reference/dashboard.png` (1672 × 941 pixels). Esta referência substitui as propostas verdes anteriores. Não reinterpretar o layout. Preservar Angular como rollback, Spring Boot Java 21, JWT, refresh, RBAC, isolamento, contratos REST, banco, migrations, cálculos, compras repetidas, preço médio, vendas e JaCoCo. Não tocar na change multimoeda. Não executar Git, deploy ou operações destrutivas. Não alterar dados reais para validar. Trabalhar em frontend-react; se já existir, auditar e reaproveitar código funcional.

## 1. OpenSpec e ferramentas
- Inspecionar repositório, AGENTS.md, changes ativas, scripts e dependências. Continuar a change React existente se compatível; caso contrário criar `midnight-sapphire-react` com proposal, design, specs e tasks. Registrar requisitos verificáveis de paridade, visual, acessibilidade, segurança, desempenho e testes. Validar strict com a CLI instalada; não arquivar.
- Usar Ponytail e Taste Skill se disponíveis; consultar instruções oficiais em https://www.tasteskill.dev. Não alegar instalação sem evidência. Não instalar ferramentas pagas ou executar scripts desconhecidos sem revisão.
- Consultar código, documentação e licenças de https://reactbits.dev/components/magic-bento, https://reactbits.dev/components/animated-list, https://reactbits.dev/components/glass-surface, https://reactbits.dev/components/reflective-card, https://reactbits.dev/components/card-nav e https://transitions.dev. Registrar versão/revisão, dependências, licença e adaptações. Preferir variantes TS originais. Não trocar os efeitos por CSS genérico sem documentar limitação real.
- React, TypeScript, Vite, Router, TanStack Query/Table, biblioteca de gráficos adequada, Lucide, Motion quando necessário, Vitest e Playwright. Reaproveitar dependências compatíveis; evitar redundância.

## 2. Referência visual imutável
Copiar o kit para a raiz do repositório como `midnight-sapphire/`. Preservar PNG original e registrar SHA-256. Não usar a imagem como fundo ou sobreposição, nem alterar referência, limiares, zoom, máscaras ou fixture para obter PASS. `reference/ReferenceLayout.tsx` e `layout.css` são ponto de partida geométrico, não implementação final nem substituto dos componentes originais. Extrair medidas e cores por amostragem de pixels e inspeção da imagem. Coordenadas abaixo normalizadas para 1648×928; multiplicar pela resolução real.

| Região | x,y | largura,altura |
|---|---|---|
| Header | 0,0 | 1648,70 |
| Rail de ícones | 0,70 | 68,540 aprox. |
| Card Nav aberto | 69,75 | 222,563 |
| Saudação e seletor | 323,87 | 1309,54 |
| KPIs | 323,159 | 1309,126 |
| Evolução | 323,303 | 853,253 |
| Alocação | 1192,303 | 440,253 |
| Posições | 323,575 | 823,298 |
| Movimentações | 1163,575 | 469,298 |

Usar grafite quase preto #080A12, superfícies #111520, safira #5275FF, azul claro #7195FF, violeta #9375E8, texto #E6EAF2. Verde #34D399 para lucro, vermelho #FB7185 para perda. Ajustar por amostragem. Tipografia compacta, números tabulares, ícones consistentes, bordas finas luminosas, reflexos localizados e ondas azuis/violetas decorativas atrás do conteúdo. Não criar neon excessivo, não usar verde como cor de navegação. Preservar tema claro com tokens próprios.

## 3. Implementação dos componentes
- Header: marca, busca funcional, indicadores IBOV/USD/CDI reais, perfil, seletor de carteira e atualização. Não inventar notificações nem endpoints. Ausência de dados com traço e explicação discreta.
- Rail compacto + Card Nav original: três grupos Visão Geral, Operações e Gestão, expansão animada igual à referência, rota ativa, Escape, foco, clique externo, fechamento ao navegar, mobile. ADMIN somente para autorizado; rotas reais. No cenário visual, menu aberto como no PNG.
- Magic Bento: quatro KPIs em linha, primeiro mais largo, grid de gráficos e detalhes; adaptar glow para safira, spotlight segue ponteiro, feedback de clique, sem partículas excessivas. Reflective Card original no patrimônio e resumos seletivos, reflexos metálicos azul/prata, sem câmera/microfone. Não inclinar texto de forma que prejudique leitura.
- Evolução: linha azul, área gradiente, eixos compactos, crosshair, tooltip, filtros suportados, expansão funcional, pontos reais. Alocação: donut azul/violeta/ciano, legenda e percentuais reais, hover por segmento. Não inventar classes nem histórico.
- Glass Surface original em tabelas, header e menu: parâmetros iniciais distortionScale=-180, displace=.5, backgroundOpacity=.1, borderWidth=.07, brightness=50, opacity=.93, blur=11, saturation=1, redOffset=0, greenOffset=10, blueOffset=20, refraction=true, renderer=auto; validar API da versão escolhida. Uma superfície por tabela, fallback documentado, sem distorcer texto. Hover localizado azul nas linhas; preservar verde/vermelho dos resultados.
- Tabela de posições: logo real, ticker, tipo, quantidade, preço médio, atual, valor atual, resultado, rentabilidade, ações; tabs reais, ordenação e paginação conforme contratos. Semântica table e acessibilidade. Animated List original adaptado a registros e rolagem de movimentações, busca, históricos; não reiniciar a animação a cada cotação, não sequestrar scroll.
- Transitions.dev: selecionar exemplos de skeleton/reveal, números, tabs, modais, drawers, toast, tooltip e navegação; usar apenas código licenciado. Hover 150–200ms, menus 250–350ms, números 700–900ms como ponto inicial. Sem atrasos artificiais, respeitar reduced motion, teclado e touch. Remover listeners e RAF ao desmontar. Ondas de fundo leves, sem interferir com cliques.
- Login/cadastro: mesma identidade safira, autenticação real, feedback, loading, validação. Não existe mockup específico de login nesta referência; criar versão coerente e solicitar aprovação separada.

## 4. Paridade funcional
Inventariar Angular: rotas, DTOs, serviços, endpoints, cookies, refresh, interceptors, guards, erros, formulários e testes. Matriz Angular→React com evidências. Preservar sessão e segurança sem introduzir armazenamento inseguro. Não inventar endpoints nem mocks em produção. Usar fixtures somente em testes e modo visual de desenvolvimento explicitamente isolado. Implementar Shell, login/cadastro e dashboard real primeiro; migrar demais telas após aprovação visual. Validar USER/ADMIN, ownership, compras repetidas, preço médio, vendas parcial/total, históricos e corretoras com banco descartável. Não duplicar cálculos financeiros no cliente.

## 5. Visual Quality Gate — obrigatório
1. Criar rota de desenvolvimento `/visual-reference` (ou configurar VISUAL_URL) que renderize os MESMOS componentes reais com fixture determinística correspondente aos dados ilustrativos do PNG. Não incluir essa rota/fixture no build de produção. Usar relógio fixo, fontes locais, imagens de teste estáveis, menu aberto, filtro 12M e tooltip fixado no ponto da referência. Fixture é apenas para comparação, nunca dado financeiro real. Corrigir inconsistências ilustrativas em produção, não no PNG.
2. Definir `data-visual-ready=true` somente após renderização completa, fontes, gráficos e fixture carregados. Desabilitar movimento na captura estática, não na aplicação normal. Não mascarar regiões. Screenshot viewport nativo do PNG, DPR 1, sem zoom.
3. Em `midnight-sapphire/visual-qa`, executar npm install, npx playwright install chromium, npm run compare. Definir ITERATION=01, 02 etc. O script gera actual.png, diff.png, diffs por região e report.json. Gate inicial: diferença global <=10% e cada região <=15% (Pixelmatch threshold .15, antialias ignorado). Não confundir com identidade pixel a pixel ou qualidade semântica. Não afrouxar gate sem autorização.
4. Abrir PNG original, captura e diffs. Avaliar composição, cor, contraste, tipografia, geometria, reflexos, ondas, ícones, alinhamento, densidade, legibilidade. Registrar divergências e ações. Verificar caixas principais por boundingBox, tolerância inicial 8px na resolução de referência. Não aceitar só um número global.
5. Se falhar, corrigir causa raiz; se a estrutura estiver errada, reconstruir a região inteira. Reexecutar build, captura e gate. Preservar componentes aprovados e regras funcionais. Repetir automaticamente até PASS ou 12 iterações por sessão. Se estagnar por 3 iterações, mudar estratégia de layout/componente em vez de repetir CSS. Se limite atingido, marcar BLOCKED, registrar melhor resultado, divergências e próximos passos; não declarar concluído. Não apagar código funcional nem reiniciar o projeto inteiro. Guardar todas as evidências.
6. Mesmo com PASS, revisão visual humana obrigatória. Testar estados normais e interativos separadamente, sem exigir que screenshots de hover coincidam com PNG estático. Gravar vídeos: cursor nos KPIs e tabela, Card Nav, scroll Animated List, Reflective Card, refração Glass Surface, tooltip, donut, filtros, loading e transições. Assertivas Playwright para mudanças de coordenadas, visibilidade, foco e ações. Testar 1920×1080, 3440×1440, 1440×900 e mobile; verificar overflow e legibilidade.

## 6. Testes e conclusão
Executar Vitest, cobertura HTML, gate >=86% em statements, branches, functions e lines globalmente e nas pastas do relatório principal, build, Playwright, OpenSpec strict. Preservar cenários Angular, não excluir código para subir cobertura. Abrir relatório frontend e JaCoCo existente no navegador; JaCoCo mede Java, não React. Não modificar gate backend. Validar integração real isolada e separar resultados de fixture. Não marcar tasks sem evidência.

Entregar URL real, screenshots, diffs, métricas por iteração, vídeos, matriz de paridade, dependências/licenças, testes, cobertura, build, strict, limitações e arquivos alterados. Abrir aplicação no navegador. Parar após Shell + dashboard + autenticação para aprovação. Não migrar demais páginas nem remover Angular antes disso. Não entregar somente planejamento: executar o ciclo agora.
