# Tokens e temas

`design-tokens.css` é a fonte semântica: superfícies, texto, bordas, sombras, reflexos, gráficos, tooltip, estados financeiros, radius e motion. `data-theme="dark|light"` altera apenas valores cromáticos; estrutura, espaçamento e dimensões são compartilhados.

Componentes devem usar `var(--token)`, preservar fallback de glass sem `backdrop-filter`, `prefers-reduced-motion` e focus ring.
