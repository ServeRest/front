import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from '../../App'
import { violacoesDeAcessibilidade } from '../../teste/acessibilidade'
import { apiFalsa } from '../../teste/apiFalsa'

const fulano = { _id: 'adminDaSemente01', nome: 'Fulano da Silva', email: 'fulano@qa.com', password: 'teste', administrador: 'true' as const }
const beltrano = { _id: 'beltranoDoTeste1', nome: 'Beltrano', email: 'beltrano@qa.com.br', password: 'teste', administrador: 'false' as const }
const mouse = { _id: 'mouseDoFront0001', nome: 'Mouse', preco: 100, descricao: 'Sem fio', quantidade: 5 }

function entrarComoAdmin() {
  localStorage.setItem('serverest/userEmail', fulano.email)
  localStorage.setItem('serverest/userToken', 'Bearer abc')
  localStorage.setItem('serverest/userNome', fulano.nome)
}

function abrir(caminho: string) {
  return render(<MemoryRouter initialEntries={[caminho]}><App /></MemoryRouter>)
}

beforeEach(() => { localStorage.clear(); entrarComoAdmin() })
afterEach(() => vi.unstubAllGlobals())

describe('acesso', () => {
  test('sem token salvo, a área do admin leva ao login', () => {
    localStorage.clear()
    abrir('/admin/listarprodutos')
    expect(screen.getByRole('heading', { name: 'Login' })).toBeTruthy()
  })

  test('Logout limpa o localStorage e volta ao login', () => {
    abrir('/admin/home')
    fireEvent.click(screen.getByTestId('logout'))
    expect(localStorage.length).toBe(0)
    expect(screen.getByRole('heading', { name: 'Login' })).toBeTruthy()
  })

  test('o menu tem os data-testid e as rotas do antigo', () => {
    abrir('/admin/home')
    const menu = screen.getByRole('navigation', { name: 'Administração' })
    const links = [...menu.querySelectorAll('a')].map(a => [a.dataset.testid, a.getAttribute('href')])
    expect(links).toEqual([
      ['home', '/admin/home'],
      ['cadastrar-usuarios', '/admin/cadastrarusuarios'],
      ['listar-usuarios', '/admin/listarusuarios'],
      ['cadastrar-produtos', '/admin/cadastrarprodutos'],
      ['listar-produtos', '/admin/listarprodutos'],
      ['link-relatorios', '/admin/relatorios'],
    ])
  })
})

describe('home do admin', () => {
  test('dá as boas-vindas pelo nome e leva a cada funcionalidade', () => {
    abrir('/admin/home')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Bem Vindo Fulano da Silva')
    expect(screen.getByTestId('cadastrarUsuarios').getAttribute('href')).toBe('/admin/cadastrarusuarios')
    expect(screen.getByTestId('listarUsuarios').getAttribute('href')).toBe('/admin/listarusuarios')
    expect(screen.getByTestId('cadastrarProdutos').getAttribute('href')).toBe('/admin/cadastrarprodutos')
    expect(screen.getByTestId('listarProdutos').getAttribute('href')).toBe('/admin/listarprodutos')
    expect(screen.getByTestId('relatorios').getAttribute('href')).toBe('/admin/relatorios')
  })
})

describe('usuários', () => {
  test('o cadastro manda os campos e, com sucesso, abre a lista', async () => {
    const chamadas = apiFalsa({
      'POST /usuarios': { status: 201, corpo: { message: 'Cadastro realizado com sucesso', _id: 'x' } },
      'GET /usuarios': { status: 200, corpo: { quantidade: 2, usuarios: [fulano, beltrano] } },
    })
    abrir('/admin/cadastrarusuarios')
    fireEvent.change(screen.getByTestId('nome'), { target: { value: 'Beltrano' } })
    fireEvent.change(screen.getByTestId('email'), { target: { value: 'beltrano@qa.com.br' } })
    fireEvent.change(screen.getByTestId('password'), { target: { value: 'teste' } })
    fireEvent.click(screen.getByTestId('cadastrarUsuario'))

    expect(await screen.findByRole('heading', { name: 'Lista dos usuários' })).toBeTruthy()
    expect(chamadas[0].corpo).toEqual({ nome: 'Beltrano', email: 'beltrano@qa.com.br', password: 'teste', administrador: 'false' })
  })

  test('a lista mostra cada usuário com um id por linha, e Excluir apaga e recarrega', async () => {
    const chamadas = apiFalsa({
      'GET /usuarios': [
        { status: 200, corpo: { quantidade: 2, usuarios: [fulano, beltrano] } },
        { status: 200, corpo: { quantidade: 1, usuarios: [fulano] } },
      ],
      'DELETE /usuarios/beltranoDoTeste1': { status: 200, corpo: { message: 'Registro excluído com sucesso' } },
    })
    abrir('/admin/listarusuarios')
    const linha = await screen.findByTestId('usuario-beltranoDoTeste1')
    expect(within(linha).getByText('beltrano@qa.com.br')).toBeTruthy()

    fireEvent.click(within(linha).getByRole('button', { name: 'Excluir' }))
    const confirmacao = screen.getByTestId('confirmacao')
    expect(within(confirmacao).getByRole('heading').textContent).toBe('Excluir Beltrano?')
    fireEvent.click(within(confirmacao).getByTestId('confirmar'))
    await vi.waitFor(() => expect(screen.queryByTestId('usuario-beltranoDoTeste1')).toBeNull())
    expect(screen.queryByTestId('confirmacao')).toBeNull()
    expect(chamadas.map(c => c.rota)).toEqual(['GET /usuarios', 'DELETE /usuarios/beltranoDoTeste1', 'GET /usuarios'])
  })

  test('Cancelar fecha a confirmação sem chamar a API', async () => {
    const chamadas = apiFalsa({ 'GET /usuarios': { status: 200, corpo: { quantidade: 2, usuarios: [fulano, beltrano] } } })
    abrir('/admin/listarusuarios')
    const linha = await screen.findByTestId('usuario-beltranoDoTeste1')
    fireEvent.click(within(linha).getByRole('button', { name: 'Excluir' }))
    fireEvent.click(screen.getByTestId('cancelar'))

    expect(screen.queryByTestId('confirmacao')).toBeNull()
    expect(screen.getByTestId('usuario-beltranoDoTeste1')).toBeTruthy()
    expect(chamadas.map(c => c.rota)).toEqual(['GET /usuarios'])
  })

  test('não deixa excluir o próprio usuário, como o antigo', async () => {
    const chamadas = apiFalsa({ 'GET /usuarios': { status: 200, corpo: { quantidade: 1, usuarios: [fulano] } } })
    abrir('/admin/listarusuarios')
    const linha = await screen.findByTestId('usuario-adminDaSemente01')
    fireEvent.click(within(linha).getByRole('button', { name: 'Excluir' }))

    expect(screen.getByText('Não é possível excluir o próprio usuário!')).toBeTruthy()
    expect(screen.queryByTestId('confirmacao')).toBeNull()
    expect(chamadas.map(c => c.rota)).toEqual(['GET /usuarios'])
  })

  test('sem resposta da API, a lista diz isso em vez de ficar vazia', async () => {
    apiFalsa({ 'GET /usuarios': new TypeError('Failed to fetch') })
    abrir('/admin/listarusuarios')
    expect(await screen.findByText('Não foi possível falar com a API. Tente de novo.')).toBeTruthy()
  })
})

describe('produtos', () => {
  test('o cadastro manda preço e quantidade como número, o token, e abre a lista', async () => {
    const chamadas = apiFalsa({
      'POST /produtos': { status: 201, corpo: { message: 'Cadastro realizado com sucesso', _id: 'x' } },
      'GET /produtos': { status: 200, corpo: { quantidade: 1, produtos: [mouse] } },
    })
    abrir('/admin/cadastrarprodutos')
    fireEvent.change(screen.getByTestId('nome'), { target: { value: 'Mouse' } })
    fireEvent.change(screen.getByTestId('preco'), { target: { value: '100' } })
    fireEvent.change(screen.getByTestId('descricao'), { target: { value: 'Sem fio' } })
    fireEvent.change(screen.getByTestId('quantity'), { target: { value: '5' } })
    fireEvent.click(screen.getByTestId('cadastarProdutos'))

    expect(await screen.findByRole('heading', { name: 'Lista dos Produtos' })).toBeTruthy()
    expect(chamadas[0].corpo).toEqual({ nome: 'Mouse', preco: 100, descricao: 'Sem fio', quantidade: 5 })
    expect(chamadas[0].headers.Authorization).toBe('Bearer abc')
  })

  test('campos em branco mostram uma mensagem da API por campo', async () => {
    apiFalsa({
      'POST /produtos': { status: 400, corpo: { nome: 'nome é obrigatório', preco: 'preco é obrigatório' } },
    })
    abrir('/admin/cadastrarprodutos')
    fireEvent.click(screen.getByTestId('cadastarProdutos'))

    expect(await screen.findByText('Nome é obrigatório')).toBeTruthy()
    expect(screen.getByText('Preco é obrigatório')).toBeTruthy()
  })

  test('Excluir com o token vencido mostra a mensagem da API e mantém a linha', async () => {
    apiFalsa({
      'GET /produtos': { status: 200, corpo: { quantidade: 1, produtos: [mouse] } },
      'DELETE /produtos/mouseDoFront0001': {
        status: 401,
        corpo: { message: 'Token de acesso ausente, inválido, expirado ou usuário do token não existe mais' },
      },
    })
    abrir('/admin/listarprodutos')
    const linha = await screen.findByTestId('produto-mouseDoFront0001')
    fireEvent.click(within(linha).getByRole('button', { name: 'Excluir' }))
    fireEvent.click(screen.getByTestId('confirmar'))

    expect(await screen.findByText(/Token de acesso ausente/)).toBeTruthy()
    expect(screen.getByTestId('produto-mouseDoFront0001')).toBeTruthy()
  })

  test('lista vazia diz que não há produtos', async () => {
    apiFalsa({ 'GET /produtos': { status: 200, corpo: { quantidade: 0, produtos: [] } } })
    abrir('/admin/listarprodutos')
    expect(await screen.findByText('Nenhum produto cadastrado.')).toBeTruthy()
  })
})

describe('acessibilidade', () => {
  test.each([
    '/admin/home', '/admin/cadastrarusuarios', '/admin/cadastrarprodutos', '/admin/relatorios',
  ])('%s não tem violação detectável pelo axe', async (caminho) => {
    const { container } = abrir(caminho)
    expect(await violacoesDeAcessibilidade(container)).toEqual([])
  })

  test.each([
    ['/admin/listarusuarios', 'usuario-adminDaSemente01'],
    ['/admin/listarprodutos', 'produto-mouseDoFront0001'],
  ])('%s com dados não tem violação detectável pelo axe', async (caminho, linha) => {
    apiFalsa({
      'GET /usuarios': { status: 200, corpo: { quantidade: 1, usuarios: [fulano] } },
      'GET /produtos': { status: 200, corpo: { quantidade: 1, produtos: [mouse] } },
    })
    const { container } = abrir(caminho)
    await screen.findByTestId(linha)
    expect(await violacoesDeAcessibilidade(container)).toEqual([])
  })

  test('a confirmação aberta não tem violação detectável pelo axe', async () => {
    apiFalsa({ 'GET /produtos': { status: 200, corpo: { quantidade: 1, produtos: [mouse] } } })
    const { container } = abrir('/admin/listarprodutos')
    const linha = await screen.findByTestId('produto-mouseDoFront0001')
    fireEvent.click(within(linha).getByRole('button', { name: 'Excluir' }))
    expect(await violacoesDeAcessibilidade(container)).toEqual([])
  })
})
