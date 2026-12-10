// @vitest-environment node
// No node o fetch não faz preflight de CORS, então o contrato cobre só as chamadas em si.
import { MatchersV3, PactV4 } from '@pact-foundation/pact'
import { describe, expect, it } from 'vitest'
import { criarClienteDaApi, ErroDaApi } from './cliente'

const { eachLike, like, regex } = MatchersV3

const pact = new PactV4({
  consumer: 'Pratique E2E',
  provider: 'ServeRest - API Rest',
  dir: 'pacts',
  logLevel: 'warn',
})

// Os nomes dos estados são os de test/contract/util/front.js no ServeRest/ServeRest.
const ESTADO = {
  ADMIN_DA_SEMENTE: 'existe o usuário administrador da semente',
  SEM_BELTRANO: 'não existe usuário com o e-mail beltrano@qa.com.br',
}

const admin = { email: 'fulano@qa.com', password: 'teste' }

// O front novo roda em outro domínio: sem este header o navegador descarta a resposta.
const headersDaResposta = {
  'Content-Type': regex('^application/json.*', 'application/json; charset=utf-8'),
  'Access-Control-Allow-Origin': '*',
}

describe('Pact entre o Pratique E2E e a ServeRest - API Rest', () => {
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
})
