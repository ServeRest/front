# CLAUDE.md

Orientação para sessões do Claude neste repositório. Fatos lidos em 2026-12-10, salvo indicação.

## Dois fronts, um repositório

- `main`: o front novo, "Pratique E2E", em construção. Vite, React, TypeScript, `fetch`.
- `legado`: o front antigo (Create React App), congelado, publicado em `front.serverest.dev` pela Netlify. As
  regras dele estão no `CLAUDE.md` daquele ramo. Correção do antigo é PR contra `legado`, nunca contra `main`.
- O antigo sai do ar quando os logins dele caírem abaixo de 10% da referência (11.165 `logins_ok` em 30 dias,
  medida em 2026-12-10) em duas medições mensais seguidas, nunca antes de 6 meses depois do lançamento do novo e no
  máximo em 12 meses. A medição está no `ServeRest/infra-docs` (privado), `scripts/front_uso.js`.

## Regras do front novo

1. Contrato com as suítes em dois níveis. **Garantido**: `data-testid`, rotas, ids de campo e mensagens da API do
   front antigo. **Melhor esforço**: classes e posição no DOM. Mudar um item garantido quebra a suíte de alguém.
2. Interface em pt-BR no lançamento. Termos técnicos (path, query, header, token) ficam como no Swagger.
3. Ferramentas de estudo só existem no DOM quando a pessoa as abre: fechadas, não podem mudar o que uma suíte vê.
4. Toda chamada à API tem contrato Pact; mudou método, path, corpo ou header, o contrato muda no mesmo PR.
   Consumidor `Front` em `src/api/cliente.pact.test.ts`, o mesmo nome do front antigo: o plano grátis do Pactflow
   não aceita uma integração nova (2026-12-10). Os ramos separam os dois: `main` é o novo, `legado` o antigo; os estados precisam existir em
   `test/contract/util/front.js` do ServeRest. O CI publica o contrato com o marcador do ramo; sem deploy,
   não há `can-i-deploy` (decisão de 2026-12-10).
5. Preferir o nível de teste mais baixo que cobre o risco: componente com Testing Library antes de E2E.
6. Toda tela ganha um teste com `violacoesDeAcessibilidade` (axe no jsdom, `src/teste/acessibilidade.ts`). O
   contraste de cor não é medido no jsdom e fica para o navegador.

## Compatibilidade com o front antigo

O antigo fica congelado em front.serverest.dev até pelo menos 2027-07-31, então as suítes atuais seguem rodando
lá. No novo, migrar deve ser trocar o `baseUrl` e pouco mais: mudar o comportamento só quando ensina algo de
teste, e listar cada mudança em "Diferenças para o front antigo" (página Comece aqui). Mudanças até agora:

- Excluir, nas listas do admin, abre uma confirmação na página (`<dialog>`, `data-testid` `confirmacao`,
  `confirmar` e `cancelar`). Não usar `window.confirm`: o Playwright recusa e o Cypress aceita sozinho.

O resto continua igual ao antigo:

- Mesmos caminhos de rota, mesmos `data-testid` e mesmos `placeholder`s (seletores comuns nessas suítes).
- Mesmas chaves no `localStorage`: `serverest/userEmail`, `serverest/userToken` e `serverest/userNome`
  (`src/sessao.ts`). Há suítes que entram por elas sem passar pelo login.
- Mensagens da API na tela como no antigo: uma caixa por mensagem, só a primeira letra maiúscula
  (`src/api/mensagens.ts`).
- Formulários sem `required` e sem `noValidate`: campo em branco vai à API, e campo não tocado vai ausente do
  JSON ("é obrigatório", não "não pode ficar em branco").
- Ids novos só se somam aos antigos: cada linha das listas do admin tem `usuario-<_id>` ou `produto-<_id>`.
- Rotas que exigem sessão só conferem se há token salvo, como o antigo; token vencido entra e a API recusa a
  chamada, e a tela mostra a mensagem dela.
- Interação Pact com corpo `{}` trava o verificador na API (o proxy não repassa o corpo); usar pelo menos um campo.

## Identidade visual

Tokens de cor e espaço (`src/estilo/tokens.css`), fontes (`public/fontes/`) e logo vêm do lab do serverest.dev,
copiados por `node scripts/copiar-identidade.mjs <clone do ServeRest> [ref]`. O cabeçalho de `tokens.css` diz o
commit de origem. Não editar a cópia à mão e não carregar nada do serverest.dev em tempo de execução (egress).
A barra (`src/BarraSuperior.tsx`) é reimplementada aqui, sem código compartilhado com a do lab.

## Git

PR contra `main`, histórico linear, merge por rebase, conventional commits em português, mensagem explicando o
porquê. Mudar arquivos em `.github/workflows` exige o escopo `workflow` no token
do push; sem ele, enviar por SSH.

## Verificar antes do PR

`npm run lint`, `npm run typecheck`, `npm test` e `npm run build`, os mesmos passos do CI (`.github/workflows/ci.yml`).
