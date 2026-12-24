# Contrato administrativo de corretoras

Base: `/api/v1/corretoras`

Todos os endpoints exigem autenticação JWT. `USER` e `ADMIN` podem consultar corretoras; somente `ADMIN` pode alterar o cadastro.

| Método | Rota | Permissão | Resultado |
|---|---|---|---|
| GET | `/api/v1/corretoras?page=0&size=20` | USER/ADMIN | `200` com página ordenada por razão social |
| GET | `/api/v1/corretoras/{id}` | USER/ADMIN | `200` ou `404` |
| GET | `/api/v1/corretoras/cnpj/{cnpj}` | USER/ADMIN | `200` ou `404` |
| POST | `/api/v1/corretoras` | ADMIN | `201`; valida CNPJ, empresa, CEP e duplicidade |
| PUT | `/api/v1/corretoras/{id}` | ADMIN | `200`; edita contato/endereço administrativo |
| POST | `/api/v1/corretoras/{id}/revalidacao-empresarial` | ADMIN | `200` após revalidação empresarial |
| DELETE | `/api/v1/corretoras/{id}` | ADMIN | `204`; `409` se houver posição vinculada |

## PUT request

```json
{
  "numero": "100",
  "complemento": "Sala 2",
  "email": "contato@corretora.example",
  "telefone": "11999999999",
  "website": "https://corretora.example"
}
```

O PUT não aceita CNPJ, razão social, status de validação, auditoria de provedor ou referências financeiras. O identificador e o CNPJ normalizado permanecem inalterados.

## Erros

- `401`: token ausente, inválido ou expirado.
- `403`: USER tentando operação administrativa.
- `400` com `VALIDATION_ERROR`: corpo inválido.
- `404` com `RESOURCE_NOT_FOUND`: corretora inexistente.
- `409` com `DUPLICATE_RESOURCE`: CNPJ já cadastrado.
- `409` com `ASSET_IN_USE`: exclusão comprometeria posição financeira.

O formato de erro segue o contrato comum da API, incluindo `timestamp`, `status`, `code`, `message`, `path` e violações de campo quando aplicável.
