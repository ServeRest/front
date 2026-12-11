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

1. O novo não copia o antigo (decisão de 2026-12-11). Cada tela segue o objetivo do site: ser o melhor alvo para
   estudar E2E e ligar a interface à API. Quem tem suíte do antigo continua com ele em front.serverest.dev.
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

## Decisões de interface

- Seletor por papel e rótulo: todo campo tem `<label>`, todo botão tem texto. Não usar `data-testid`; ele só entra
  num elemento sem papel nem rótulo, com o motivo num comentário. Os testes de componente usam `getByRole` e
  `getByLabelText`, o mesmo que o site ensina.
- Rotas pelos recursos da API: `/entrar`, `/cadastro`, `/loja`, `/admin`, `/admin/usuarios`,
  `/admin/usuarios/novo`, `/admin/produtos`, `/admin/produtos/novo`. O `name` de cada campo é o nome do campo na API.
- Mensagens da API na tela com o texto exato que ela devolve, uma caixa por mensagem: o teste de E2E e o de API
  conferem a mesma frase.
- Formulários sem `required`: campo em branco vai à API, e campo não tocado fica fora do JSON ("é obrigatório" e
  "não pode ficar em branco" são casos diferentes).
- Rotas com sessão só conferem se há token salvo. Token vencido entra e a API recusa a chamada; a tela mostra a
  mensagem dela.
- Sessão em `serverest/userEmail`, `serverest/userToken`, `serverest/userNome` e `serverest/userId`
  (`src/sessao.ts`). Sair apaga só as chaves do ServeRest, inclusive a lista de compras. Sem o id (sessão gravada à
  mão), o carrinho acha o usuário pelo e-mail.
- Loja: a lista de compras fica só no navegador (`serverest/listaDeCompras`, `src/listaDeCompras.ts`), porque a API
  só cria o carrinho inteiro de uma vez. "Criar carrinho" manda a lista num `POST /carrinhos`; a tela do carrinho
  lê da API (`GET /carrinhos?idUsuario=`) e mostra os totais que ela calculou. A quantidade não é limitada ao
  estoque na tela: a API recusa e a mensagem dela aparece. A busca vai na URL e na API como `?nome=`.
- Excluir pede confirmação num `<dialog>` da página, nunca `window.confirm`: o Playwright recusa o nativo e o
  Cypress o aceita sozinho.
- Botão ou tela que ainda não funciona não aparece.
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
