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
}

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
        const mensagem = await criarClienteDaApi(servidor.url).cadastrarUsuario({ ...beltrano, administrador: false })
        expect(mensagem).toBe('Cadastro realizado com sucesso')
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
        resposta.headers(headersDaResposta).jsonBody({ message: like('Registro excluído com sucesso') })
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
        resposta.headers(headersDaResposta).jsonBody({ message: like('Registro excluído com sucesso') })
      })
      .executeTest(async (servidor) => {
        expect(await criarClienteDaApi(servidor.url).excluirProduto(TOKEN, 'produtoPactFront')).toBe('Registro excluído com sucesso')
      }))
})
