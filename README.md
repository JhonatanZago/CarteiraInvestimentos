# Kit Midnight Sapphire
Copie esta pasta inteira para a raiz de CarteiraInvestimento, com nome `midnight-sapphire`. Envie `COMANDO-CODEX.md` ao Codex. A imagem oficial está em `reference/dashboard.png`. Os arquivos TSX/CSS são uma base de composição, não um frontend completo. O comparador exige que o Codex implemente a rota de fixture descrita no comando e inicie o servidor.

PowerShell, após a implementação:

```powershell
cd midnight-sapphire/visual-qa
npm install
npx playwright install chromium
$env:VISUAL_URL='http://127.0.0.1:5173/visual-reference'
$env:ITERATION='01'
npm run compare
```

Exit code 1 indica reprovação; falhas de execução também devem ser investigadas. Os resultados ficam em `visual-qa/results/01/`. Use identificadores diferentes a cada iteração. O script compara, não edita código: o Codex deve executar o ciclo de correções descrito no comando. Limiares iniciais são propostas, não garantia de fidelidade perfeita. Não publicar fixtures ou evidências com dados sensíveis. Dependências e execução no navegador ainda precisam ser validadas no ambiente local.
