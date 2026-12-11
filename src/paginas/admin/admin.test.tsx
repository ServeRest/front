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

const linhaDe = (texto: string) => screen.findByRole('row', { name: new RegExp(texto) })
const confirmacao = () => screen.queryByRole('dialog')

describe('acesso', () => {
  test('sem token salvo, a área do admin leva à tela de entrada', () => {
    localStorage.clear()
    abrir('/admin/produtos')
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeTruthy()
  })

  test('Sair apaga só a sessão do ServeRest e volta à tela de entrada', () => {
    localStorage.setItem('outra-coisa', 'fica')
    localStorage.setItem('serverest/listaDeCompras', '[]')
    abrir('/admin')
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(localStorage.getItem('serverest/userToken')).toBeNull()
    expect(localStorage.getItem('serverest/userEmail')).toBeNull()
    expect(localStorage.getItem('serverest/userNome')).toBeNull()
    expect(localStorage.getItem('serverest/listaDeCompras')).toBeNull()
    expect(localStorage.getItem('outra-coisa')).toBe('fica')
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeTruthy()
  })

  test('o menu leva a cada tela pelas rotas dos recursos da API', () => {
    abrir('/admin')
    const menu = screen.getByRole('navigation', { name: 'Administração' })
    const links = within(menu).getAllByRole('link').map(a => [a.textContent, a.getAttribute('href')])
    expect(links).toEqual([
      ['Início', '/admin'],
      ['Usuários', '/admin/usuarios'],
      ['Novo usuário', '/admin/usuarios/novo'],
      ['Produtos', '/admin/produtos'],
      ['Novo produto', '/admin/produtos/novo'],
    ])
  })
})

describe('início do admin', () => {
  test('cumprimenta pelo nome e leva a cada tela', () => {
    abrir('/admin')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Administração')
    expect(screen.getByText(/Olá, Fulano da Silva\./)).toBeTruthy()
    const destinos = [
      ['Ver usuários', '/admin/usuarios'],
      ['Cadastrar usuário', '/admin/usuarios/novo'],
      ['Ver produtos', '/admin/produtos'],
      ['Cadastrar produto', '/admin/produtos/novo'],
    ]
    for (const [nome, rota] of destinos) {
      expect(screen.getByRole('link', { name: nome }).getAttribute('href')).toBe(rota)
    }
  })
})

describe('usuários', () => {
  test('o cadastro manda os campos e, com sucesso, abre a lista', async () => {
    const chamadas = apiFalsa({
      'POST /usuarios': { status: 201, corpo: { message: 'Cadastro realizado com sucesso', _id: 'x' } },
      'GET /usuarios': { status: 200, corpo: { quantidade: 2, usuarios: [fulano, beltrano] } },
    })
    abrir('/admin/usuarios/novo')
    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Beltrano' } })
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'beltrano@qa.com.br' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'teste' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByRole('heading', { name: 'Usuários' })).toBeTruthy()
    expect(chamadas[0].corpo).toEqual({ nome: 'Beltrano', email: 'beltrano@qa.com.br', password: 'teste', administrador: 'false' })
  })

  test('a lista mostra cada usuário, e Excluir pede confirmação, apaga e recarrega', async () => {
    const chamadas = apiFalsa({
      'GET /usuarios': [
        { status: 200, corpo: { quantidade: 2, usuarios: [fulano, beltrano] } },
        { status: 200, corpo: { quantidade: 1, usuarios: [fulano] } },
      ],
      'DELETE /usuarios/beltranoDoTeste1': { status: 200, corpo: { message: 'Registro excluído com sucesso' } },
    })
    abrir('/admin/usuarios')
    const linha = await linhaDe('beltrano@qa.com.br')
    expect(within(linha).queryByRole('button', { name: 'Editar' })).toBeNull()

    fireEvent.click(within(linha).getByRole('button', { name: 'Excluir' }))
    const janela = screen.getByRole('dialog', { name: 'Excluir Beltrano?' })
    fireEvent.click(within(janela).getByRole('button', { name: 'Excluir' }))
    await vi.waitFor(() => expect(screen.queryByRole('row', { name: /beltrano@qa.com.br/ })).toBeNull())
    expect(confirmacao()).toBeNull()
    expect(chamadas.map(c => c.rota)).toEqual(['GET /usuarios', 'DELETE /usuarios/beltranoDoTeste1', 'GET /usuarios'])
  })

  test('Cancelar fecha a confirmação sem chamar a API', async () => {
    const chamadas = apiFalsa({ 'GET /usuarios': { status: 200, corpo: { quantidade: 2, usuarios: [fulano, beltrano] } } })
    abrir('/admin/usuarios')
    const linha = await linhaDe('beltrano@qa.com.br')
    fireEvent.click(within(linha).getByRole('button', { name: 'Excluir' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(confirmacao()).toBeNull()
    expect(screen.getByRole('row', { name: /beltrano@qa.com.br/ })).toBeTruthy()
    expect(chamadas.map(c => c.rota)).toEqual(['GET /usuarios'])
  })

  test('não deixa excluir o próprio usuário', async () => {
    const chamadas = apiFalsa({ 'GET /usuarios': { status: 200, corpo: { quantidade: 1, usuarios: [fulano] } } })
    abrir('/admin/usuarios')
    const linha = await linhaDe('fulano@qa.com')
    fireEvent.click(within(linha).getByRole('button', { name: 'Excluir' }))

    expect(screen.getByText('Não é possível excluir o próprio usuário.')).toBeTruthy()
    expect(confirmacao()).toBeNull()
    expect(chamadas.map(c => c.rota)).toEqual(['GET /usuarios'])
  })

  test('sem resposta da API, a lista diz isso em vez de ficar vazia', async () => {
    apiFalsa({ 'GET /usuarios': new TypeError('Failed to fetch') })
    abrir('/admin/usuarios')
    expect(await screen.findByText('Não foi possível falar com a API. Tente de novo.')).toBeTruthy()
  })
})

describe('produtos', () => {
  test('o cadastro manda preço e quantidade como número, o token, e abre a lista', async () => {
    const chamadas = apiFalsa({
      'POST /produtos': { status: 201, corpo: { message: 'Cadastro realizado com sucesso', _id: 'x' } },
      'GET /produtos': { status: 200, corpo: { quantidade: 1, produtos: [mouse] } },
    })
    abrir('/admin/produtos/novo')
    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Mouse' } })
    fireEvent.change(screen.getByLabelText('Preço'), { target: { value: '100' } })
    fireEvent.change(screen.getByLabelText('Descrição'), { target: { value: 'Sem fio' } })
    fireEvent.change(screen.getByLabelText('Quantidade'), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByRole('heading', { name: 'Produtos' })).toBeTruthy()
    expect(chamadas[0].corpo).toEqual({ nome: 'Mouse', preco: 100, descricao: 'Sem fio', quantidade: 5 })
    expect(chamadas[0].headers.Authorization).toBe('Bearer abc')
  })

  test('a imagem vai como o nome do arquivo escolhido', async () => {
    const chamadas = apiFalsa({ 'POST /produtos': { status: 400, corpo: { nome: 'nome é obrigatório' } } })
    abrir('/admin/produtos/novo')
    const arquivo = new File(['x'], 'mouse.png', { type: 'image/png' })
    fireEvent.change(screen.getByLabelText('Imagem'), { target: { files: [arquivo] } })
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))

    await screen.findByText('nome é obrigatório')
    expect(chamadas[0].corpo).toEqual({ imagem: 'mouse.png' })
  })

  test('campos em branco mostram cada mensagem da API como ela mandou', async () => {
    apiFalsa({
      'POST /produtos': { status: 400, corpo: { nome: 'nome é obrigatório', preco: 'preco é obrigatório' } },
    })
    abrir('/admin/produtos/novo')
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByText('nome é obrigatório')).toBeTruthy()
    expect(screen.getByText('preco é obrigatório')).toBeTruthy()
  })

  test('Excluir com o token vencido mostra a mensagem da API e mantém a linha', async () => {
    apiFalsa({
      'GET /produtos': { status: 200, corpo: { quantidade: 1, produtos: [mouse] } },
      'DELETE /produtos/mouseDoFront0001': {
        status: 401,
        corpo: { message: 'Token de acesso ausente, inválido, expirado ou usuário do token não existe mais' },
      },
    })
    abrir('/admin/produtos')
    const linha = await linhaDe('Sem fio')
    fireEvent.click(within(linha).getByRole('button', { name: 'Excluir' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Excluir' }))

    expect(await screen.findByText(/Token de acesso ausente/)).toBeTruthy()
    expect(screen.getByRole('row', { name: /Sem fio/ })).toBeTruthy()
  })

  test('lista vazia diz que não há produtos', async () => {
    apiFalsa({ 'GET /produtos': { status: 200, corpo: { quantidade: 0, produtos: [] } } })
    abrir('/admin/produtos')
    expect(await screen.findByText('Nenhum produto cadastrado.')).toBeTruthy()
  })
})

describe('acessibilidade', () => {
  test.each([
    '/admin', '/admin/usuarios/novo', '/admin/produtos/novo',
  ])('%s não tem violação detectável pelo axe', async (caminho) => {
    const { container } = abrir(caminho)
    expect(await violacoesDeAcessibilidade(container)).toEqual([])
  })

  test.each([
    ['/admin/usuarios', 'fulano@qa.com'],
    ['/admin/produtos', 'Sem fio'],
  ])('%s com dados não tem violação detectável pelo axe', async (caminho, texto) => {
    apiFalsa({
      'GET /usuarios': { status: 200, corpo: { quantidade: 1, usuarios: [fulano] } },
      'GET /produtos': { status: 200, corpo: { quantidade: 1, produtos: [mouse] } },
    })
    const { container } = abrir(caminho)
    await linhaDe(texto)
    expect(await violacoesDeAcessibilidade(container)).toEqual([])
  })

  test('a confirmação aberta não tem violação detectável pelo axe', async () => {
    apiFalsa({ 'GET /produtos': { status: 200, corpo: { quantidade: 1, produtos: [mouse] } } })
    const { container } = abrir('/admin/produtos')
    const linha = await linhaDe('Sem fio')
    fireEvent.click(within(linha).getByRole('button', { name: 'Excluir' }))
    expect(await violacoesDeAcessibilidade(container)).toEqual([])
  })
})
