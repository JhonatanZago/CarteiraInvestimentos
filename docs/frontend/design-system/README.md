# Premium Wealth 3.0 — Design System Sapphire

O Design System é compartilhado pelo frontend React e possui os temas Midnight Sapphire e Pearl Sapphire. Componentes recebem dados por propriedades; fixtures fictícios ficam exclusivamente em `features/DesignSystemDemo.tsx` e testes.

## Uso básico

```tsx
import { MetricCard } from '../components/financial';
import { DataTable } from '../components/tables';
import { ChartContainer } from '../components/charts';

<MetricCard label="Patrimônio total" value={portfolio.total} />
<DataTable columns={columns} rows={rows} rowKey={row => row.id} />
<ChartContainer title="Evolução" state={query.isLoading ? 'loading' : 'ready'} />
```

Para uma nova página, usar `AppShell`/`PremiumPage`, consumir APIs e DTOs reais, manter estados de loading/error/unavailable e nunca importar fixtures da demonstração.
