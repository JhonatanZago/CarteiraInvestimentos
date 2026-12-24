# Formatação financeira

`formatFinancialValue` centraliza BRL e demais códigos de moeda fornecidos pelo contrato. `formatPercentage` preserva sinal e duas casas. Quantidades usam `FinancialValue` com `format="number"`; datas devem usar `Intl.DateTimeFormat('pt-BR')` na feature.

Lucro usa positivo, prejuízo negativo, zero neutro e indisponibilidade explícita. Nenhum componente converte moedas ou recalcula regras financeiras.
