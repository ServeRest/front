# ServeRest front

Front do [ServeRest](https://serverest.dev): uma loja virtual para praticar automação de testes E2E e resolver
desafios técnicos, usando a mesma API REST do ServeRest.

> **Em construção.** O front atual continua em [front.serverest.dev](https://front.serverest.dev) e o código dele
> está no ramo [`legado`](https://github.com/ServeRest/front/tree/legado). Correções do front atual são PR contra
> `legado`.

## Rodar localmente

Requer o Node da versão em `.nvmrc`.

```sh
npm ci
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm run lint` | oxlint, falha com qualquer aviso |
| `npm run typecheck` | TypeScript |
| `npm test` | Vitest com Testing Library |
| `npm run build` | Build de produção em `dist/` |
