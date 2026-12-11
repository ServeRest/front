// @vitest-environment node
// No node o fetch não faz preflight de CORS, então o contrato cobre só as chamadas em si.
import { MatchersV3, PactV4 } from '@pact-foundation/pact'
import { describe, expect, it } from 'vitest'
import { criarClienteDaApi, ErroDaApi } from './cliente'

const { eachLike, like, regex } = MatchersV3

const pact = new PactV4({
  consumer: 'Front',
  provider: 'ServeRest - API Rest',
  dir: 'pacts',
  logLevel: 'warn',
})

// Os nomes dos estados são os de test/contract/util/front.js no ServeRest/ServeRest.
const ESTADO = {
  ADMIN_DA_SEMENTE: 'existe o usuário administrador da semente',
  SEM_BELTRANO: 'não existe usuário com o e-mail beltrano@qa.com.br',
  USUARIO_DO_CONTRATO: 'existe um usuário não administrador com o id usuarioPactFront',
  PRODUTO_DO_CONTRATO: 'existe um produto chamado Produto do Front com o id produtoPactFront',
  SEM_MOUSE_E_TECLADO: 'não existem os produtos Mouse do Front e Teclado do Front',
  SEM_CARRINHO: 'o administrador da semente não tem carrinho e existe o produto produtoPactFront',
  COM_CARRINHO: 'o administrador da semente tem um carrinho com 2 unidades do produto produtoPactFront',
}

const ID_DO_ADMIN = '0uxuPY0cbmQhpEz1'

// Um token qualquer no formato certo: na verificação, a API troca pelo token de um login real do admin.
const TOKEN = 'Bearer eyJhbGciOiJIUzI1NiJ9.e30.c2ln'

const admin = { email: 'fulano@qa.com', password: 'teste' }
const beltrano = { nome: 'Beltrano', email: 'beltrano@qa.com.br', password: 'teste', administrador: 'false' }

// O front novo roda em outro domínio: sem este header o navegador descarta a resposta.
const headersDaResposta = {
  'Content-Type': regex('^application/json.*', 'application/json; charset=utf-8'),
  'Access-Control-Allow-Origin': '*',
}

describe('Pact entre o Front (novo) e a ServeRest - API Rest', () => {
  it('POST /login devolve o authorization', () =>
    pact
      .addInteraction()
      .given(ESTADO.ADMIN_DA_SEMENTE)
      .uponReceiving('um login com e-mail e senha válidos')
      .withRequest('POST', '/login', (requisicao) => {
        requisicao.headers({ 'Content-Type': 'application/json' }).jsonBody(admin)
      })
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          authorization: regex('^Bearer [A-Za-z0-9._-]+$', 'Bearer eyJhbGciOiJIUzI1NiJ9.e30.c2ln'),
        })
      })
      .executeTest(async (servidor) => {
        const authorization = await criarClienteDaApi(servidor.url).login(admin.email, admin.password)
        expect(authorization).toMatch(/^Bearer /)
      }))

  it('POST /login com a senha errada devolve a mensagem que a tela mostra', () =>
    pact
      .addInteraction()
      .given(ESTADO.ADMIN_DA_SEMENTE)
      .uponReceiving('um login com a senha errada')
      .withRequest('POST', '/login', (requisicao) => {
        requisicao.headers({ 'Content-Type': 'application/json' }).jsonBody({ email: admin.email, password: 'senha errada' })
      })
      .willRespondWith(401, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ message: like('Email e/ou senha inválidos') })
      })
      .executeTest(async (servidor) => {
        const erro = await criarClienteDaApi(servidor.url).login(admin.email, 'senha errada').catch(e => e)
        expect(erro).toBeInstanceOf(ErroDaApi)
        expect(erro.status).toBe(401)
        expect(erro.message).toBe('Email e/ou senha inválidos')
      }))

  it('GET /usuarios?email= devolve só o usuário do e-mail', () =>
    pact
      .addInteraction()
      .given(ESTADO.ADMIN_DA_SEMENTE)
      .uponReceiving('uma busca de usuário pelo e-mail do administrador')
      .withRequest('GET', '/usuarios', (requisicao) => {
        requisicao.query({ email: admin.email })
      })
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          quantidade: like(1),
          usuarios: eachLike({
            nome: like('Fulano da Silva'),
            email: like(admin.email),
            password: like('teste'),
            // A tela decide se vai para a área do administrador por esta string.
            administrador: regex('^(true|false)$', 'true'),
            _id: like('0uxuPY0cbmQhpEz1'),
          }),
        })
      })
      .executeTest(async (servidor) => {
        const usuario = await criarClienteDaApi(servidor.url).buscarUsuarioPorEmail(admin.email)
        expect(usuario?.administrador).toBe('true')
      }))

  it('GET /usuarios?email= sem usuário devolve lista vazia', () =>
    pact
      .addInteraction()
      .given(ESTADO.SEM_BELTRANO)
      .uponReceiving('uma busca de usuário por um e-mail que não existe')
      .withRequest('GET', '/usuarios', (requisicao) => {
        requisicao.query({ email: 'beltrano@qa.com.br' })
      })
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ quantidade: 0, usuarios: [] })
      })
      .executeTest(async (servidor) => {
        expect(await criarClienteDaApi(servidor.url).buscarUsuarioPorEmail('beltrano@qa.com.br')).toBeNull()
      }))
  // Com corpo {} o proxy do verificador na API não repassa a requisição e ela expira; o caso sem nenhum campo fica
  // no teste de componente do login. Aqui basta um campo faltando para fixar o formato "uma mensagem por campo".
  it('POST /login sem a senha devolve a mensagem do campo', () =>
    pact
      .addInteraction()
      .given(ESTADO.ADMIN_DA_SEMENTE)
      .uponReceiving('um login sem a senha')
      .withRequest('POST', '/login', (requisicao) => {
        requisicao.headers({ 'Content-Type': 'application/json' }).jsonBody({ email: admin.email })
      })
      .willRespondWith(400, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ password: like('password é obrigatório') })
      })
      .executeTest(async (servidor) => {
        const erro = await criarClienteDaApi(servidor.url).login(admin.email).catch(e => e)
        expect(erro).toBeInstanceOf(ErroDaApi)
        expect(erro.mensagens).toEqual(['password é obrigatório'])
      }))

  it('POST /usuarios cadastra quem ainda não existe', () =>
    pact
      .addInteraction()
      .given(ESTADO.SEM_BELTRANO)
      .uponReceiving('um cadastro de usuário com e-mail novo')
      .withRequest('POST', '/usuarios', (requisicao) => {
        requisicao.headers({ 'Content-Type': 'application/json' }).jsonBody(beltrano)
      })
      .willRespondWith(201, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          message: like('Cadastro realizado com sucesso'),
          _id: like('jogfODIlXsqxNFS2'),
        })
      })
      .executeTest(async (servidor) => {
        const id = await criarClienteDaApi(servidor.url).cadastrarUsuario({ ...beltrano, administrador: false })
        expect(id).toBe('jogfODIlXsqxNFS2')
      }))

  it('POST /usuarios com e-mail já usado devolve a mensagem que a tela mostra', () =>
    pact
      .addInteraction()
      .given(ESTADO.ADMIN_DA_SEMENTE)
      .uponReceiving('um cadastro de usuário com o e-mail do administrador da semente')
      .withRequest('POST', '/usuarios', (requisicao) => {
        requisicao.headers({ 'Content-Type': 'application/json' }).jsonBody({ ...beltrano, email: admin.email })
      })
      .willRespondWith(400, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ message: like('Este email já está sendo usado') })
      })
      .executeTest(async (servidor) => {
        const erro = await criarClienteDaApi(servidor.url)
          .cadastrarUsuario({ ...beltrano, email: admin.email, administrador: false })
          .catch(e => e)
        expect(erro).toBeInstanceOf(ErroDaApi)
        expect(erro.status).toBe(400)
        expect(erro.message).toBe('Este email já está sendo usado')
      }))
  it('GET /usuarios lista os usuários para o administrador', () =>
    pact
      .addInteraction()
      .given(ESTADO.USUARIO_DO_CONTRATO)
      .uponReceiving('uma listagem de usuários')
      .withRequest('GET', '/usuarios')
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          quantidade: like(2),
          usuarios: eachLike({
            nome: like('Usuário do contrato do front'),
            email: like('usuario.pact.front@qa.com'),
            password: like('teste'),
            administrador: regex('^(true|false)$', 'false'),
            _id: like('usuarioPactFront'),
          }),
        })
      })
      .executeTest(async (servidor) => {
        const usuarios = await criarClienteDaApi(servidor.url).listarUsuarios()
        expect(usuarios[0]._id).toBe('usuarioPactFront')
      }))

  it('DELETE /usuarios/:id exclui o usuário', () =>
    pact
      .addInteraction()
      .given(ESTADO.USUARIO_DO_CONTRATO)
      .uponReceiving('uma exclusão de usuário sem carrinho')
      .withRequest('DELETE', '/usuarios/usuarioPactFront')
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ message: 'Registro excluído com sucesso' })
      })
      .executeTest(async (servidor) => {
        expect(await criarClienteDaApi(servidor.url).excluirUsuario('usuarioPactFront')).toBe('Registro excluído com sucesso')
      }))

  it('GET /produtos lista os produtos', () =>
    pact
      .addInteraction()
      .given(ESTADO.PRODUTO_DO_CONTRATO)
      .uponReceiving('uma listagem de produtos')
      .withRequest('GET', '/produtos')
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          quantidade: like(1),
          produtos: eachLike({
            nome: like('Produto do Front'),
            preco: like(100),
            descricao: like('Produto do contrato do front'),
            quantidade: like(10),
            _id: like('produtoPactFront'),
          }),
        })
      })
      .executeTest(async (servidor) => {
        const produtos = await criarClienteDaApi(servidor.url).listarProdutos()
        expect(produtos[0].preco).toBe(100)
      }))

  it('POST /produtos cadastra com o token do administrador', () =>
    pact
      .addInteraction()
      .given(ESTADO.SEM_MOUSE_E_TECLADO)
      .uponReceiving('um cadastro de produto com preço e quantidade numéricos')
      .withRequest('POST', '/produtos', (requisicao) => {
        requisicao
          .headers({ 'Content-Type': 'application/json', Authorization: like(TOKEN) })
          .jsonBody({ nome: 'Mouse do Front', preco: 100, descricao: 'Sem fio', quantidade: 5 })
      })
      .willRespondWith(201, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          message: like('Cadastro realizado com sucesso'),
          _id: like('jogfODIlXsqxNFS2'),
        })
      })
      .executeTest(async (servidor) => {
        const mensagem = await criarClienteDaApi(servidor.url)
          .cadastrarProduto(TOKEN, { nome: 'Mouse do Front', preco: '100', descricao: 'Sem fio', quantidade: '5' })
        expect(mensagem).toBe('Cadastro realizado com sucesso')
      }))

  it('POST /produtos sem o preço devolve a mensagem do campo', () =>
    pact
      .addInteraction()
      .given(ESTADO.SEM_MOUSE_E_TECLADO)
      .uponReceiving('um cadastro de produto sem o preço')
      .withRequest('POST', '/produtos', (requisicao) => {
        requisicao
          .headers({ 'Content-Type': 'application/json', Authorization: like(TOKEN) })
          .jsonBody({ nome: 'Teclado do Front', descricao: 'Mecânico', quantidade: 3 })
      })
      .willRespondWith(400, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ preco: like('preco é obrigatório') })
      })
      .executeTest(async (servidor) => {
        const erro = await criarClienteDaApi(servidor.url)
          .cadastrarProduto(TOKEN, { nome: 'Teclado do Front', descricao: 'Mecânico', quantidade: '3' })
          .catch(e => e)
        expect(erro.mensagens).toEqual(['preco é obrigatório'])
      }))

  it('DELETE /produtos/:id exclui com o token do administrador', () =>
    pact
      .addInteraction()
      .given(ESTADO.PRODUTO_DO_CONTRATO)
      .uponReceiving('uma exclusão de produto que não está em carrinho')
      .withRequest('DELETE', '/produtos/produtoPactFront', (requisicao) => {
        requisicao.headers({ Authorization: like(TOKEN) })
      })
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ message: 'Registro excluído com sucesso' })
      })
      .executeTest(async (servidor) => {
        expect(await criarClienteDaApi(servidor.url).excluirProduto(TOKEN, 'produtoPactFront')).toBe('Registro excluído com sucesso')
      }))

  it('GET /produtos?nome= busca por parte do nome', () =>
    pact
      .addInteraction()
      .given(ESTADO.PRODUTO_DO_CONTRATO)
      .uponReceiving('uma busca de produtos por parte do nome')
      .withRequest('GET', '/produtos', (requisicao) => {
        requisicao.query({ nome: 'do Front' })
      })
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          quantidade: like(1),
          produtos: eachLike({
            nome: like('Produto do Front'),
            preco: like(100),
            descricao: like('Produto do contrato do front'),
            quantidade: like(10),
            _id: like('produtoPactFront'),
          }),
        })
      })
      .executeTest(async (servidor) => {
        const produtos = await criarClienteDaApi(servidor.url).listarProdutos('do Front')
        expect(produtos[0].nome).toBe('Produto do Front')
      }))

  it('GET /produtos/:id devolve o produto', () =>
    pact
      .addInteraction()
      .given(ESTADO.PRODUTO_DO_CONTRATO)
      .uponReceiving('uma busca do produto do contrato pelo id')
      .withRequest('GET', '/produtos/produtoPactFront')
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          nome: like('Produto do Front'),
          preco: like(100),
          descricao: like('Produto do contrato do front'),
          quantidade: like(10),
          _id: 'produtoPactFront',
        })
      })
      .executeTest(async (servidor) => {
        const produto = await criarClienteDaApi(servidor.url).buscarProduto('produtoPactFront')
        expect(produto._id).toBe('produtoPactFront')
      }))

  it('GET /produtos/:id de um id que não existe devolve a mensagem que a tela mostra', () =>
    pact
      .addInteraction()
      .given(ESTADO.ADMIN_DA_SEMENTE)
      .uponReceiving('uma busca de produto por um id que não existe')
      .withRequest('GET', '/produtos/produtoInexiste1')
      .willRespondWith(400, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ message: like('Produto não encontrado') })
      })
      .executeTest(async (servidor) => {
        const erro = await criarClienteDaApi(servidor.url).buscarProduto('produtoInexiste1').catch(e => e)
        expect(erro.mensagens).toEqual(['Produto não encontrado'])
      }))

  it('POST /carrinhos cria o carrinho com o token', () =>
    pact
      .addInteraction()
      .given(ESTADO.SEM_CARRINHO)
      .uponReceiving('a criação de um carrinho por quem ainda não tem')
      .withRequest('POST', '/carrinhos', (requisicao) => {
        requisicao
          .headers({ 'Content-Type': 'application/json', Authorization: like(TOKEN) })
          .jsonBody({ produtos: [{ idProduto: 'produtoPactFront', quantidade: 2 }] })
      })
      .willRespondWith(201, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          message: like('Cadastro realizado com sucesso'),
          _id: like('jogfODIlXsqxNFS2'),
        })
      })
      .executeTest(async (servidor) => {
        const mensagem = await criarClienteDaApi(servidor.url)
          .criarCarrinho(TOKEN, [{ idProduto: 'produtoPactFront', quantidade: 2 }])
        expect(mensagem).toBe('Cadastro realizado com sucesso')
      }))

  it('POST /carrinhos de quem já tem carrinho devolve a mensagem que a tela mostra', () =>
    pact
      .addInteraction()
      .given(ESTADO.COM_CARRINHO)
      .uponReceiving('a criação de um segundo carrinho')
      .withRequest('POST', '/carrinhos', (requisicao) => {
        requisicao
          .headers({ 'Content-Type': 'application/json', Authorization: like(TOKEN) })
          .jsonBody({ produtos: [{ idProduto: 'produtoPactFront', quantidade: 1 }] })
      })
      .willRespondWith(400, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ message: like('Não é permitido ter mais de 1 carrinho') })
      })
      .executeTest(async (servidor) => {
        const erro = await criarClienteDaApi(servidor.url)
          .criarCarrinho(TOKEN, [{ idProduto: 'produtoPactFront', quantidade: 1 }])
          .catch(e => e)
        expect(erro.mensagens).toEqual(['Não é permitido ter mais de 1 carrinho'])
      }))

  it('GET /carrinhos?idUsuario= devolve o carrinho do usuário', () =>
    pact
      .addInteraction()
      .given(ESTADO.COM_CARRINHO)
      .uponReceiving('uma busca do carrinho de quem tem carrinho')
      .withRequest('GET', '/carrinhos', (requisicao) => {
        requisicao.query({ idUsuario: ID_DO_ADMIN })
      })
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          quantidade: like(1),
          carrinhos: eachLike({
            produtos: eachLike({ idProduto: like('produtoPactFront'), quantidade: like(2), precoUnitario: like(100) }),
            precoTotal: like(200),
            quantidadeTotal: like(2),
            idUsuario: ID_DO_ADMIN,
            _id: like('carrinhoDoFront1'),
          }),
        })
      })
      .executeTest(async (servidor) => {
        const carrinho = await criarClienteDaApi(servidor.url).buscarCarrinhoDoUsuario(ID_DO_ADMIN)
        expect(carrinho?.precoTotal).toBe(200)
      }))

  it('GET /carrinhos?idUsuario= de quem não tem carrinho devolve lista vazia', () =>
    pact
      .addInteraction()
      .given(ESTADO.SEM_CARRINHO)
      .uponReceiving('uma busca do carrinho de quem não tem carrinho')
      .withRequest('GET', '/carrinhos', (requisicao) => {
        requisicao.query({ idUsuario: ID_DO_ADMIN })
      })
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ quantidade: 0, carrinhos: [] })
      })
      .executeTest(async (servidor) => {
        expect(await criarClienteDaApi(servidor.url).buscarCarrinhoDoUsuario(ID_DO_ADMIN)).toBeNull()
      }))

  it('DELETE /carrinhos/concluir-compra apaga o carrinho', () =>
    pact
      .addInteraction()
      .given(ESTADO.COM_CARRINHO)
      .uponReceiving('a conclusão da compra de quem tem carrinho')
      .withRequest('DELETE', '/carrinhos/concluir-compra', (requisicao) => {
        requisicao.headers({ Authorization: like(TOKEN) })
      })
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({ message: 'Registro excluído com sucesso' })
      })
      .executeTest(async (servidor) => {
        expect(await criarClienteDaApi(servidor.url).concluirCompra(TOKEN)).toBe('Registro excluído com sucesso')
      }))

  it('DELETE /carrinhos/cancelar-compra apaga o carrinho e devolve o estoque', () =>
    pact
      .addInteraction()
      .given(ESTADO.COM_CARRINHO)
      .uponReceiving('o cancelamento da compra de quem tem carrinho')
      .withRequest('DELETE', '/carrinhos/cancelar-compra', (requisicao) => {
        requisicao.headers({ Authorization: like(TOKEN) })
      })
      .willRespondWith(200, (resposta) => {
        resposta.headers(headersDaResposta).jsonBody({
          message: 'Registro excluído com sucesso. Estoque dos produtos reabastecido',
        })
      })
      .executeTest(async (servidor) => {
        expect(await criarClienteDaApi(servidor.url).cancelarCompra(TOKEN))
          .toBe('Registro excluído com sucesso. Estoque dos produtos reabastecido')
      }))
})
