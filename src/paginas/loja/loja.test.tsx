import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from '../../App'
import { violacoesDeAcessibilidade } from '../../teste/acessibilidade'
import { apiFalsa } from '../../teste/apiFalsa'

const mouse = { _id: 'mouseDaLoja00001', nome: 'Mouse', preco: 100, descricao: 'Sem fio', quantidade: 5 }
const teclado = { _id: 'tecladoDaLoja001', nome: 'Teclado', preco: 250, descricao: 'Mecânico', quantidade: 0 }
const carrinho = {
  _id: 'carrinhoDaLoja01',
  idUsuario: 'clienteDaLoja001',
  produtos: [{ idProduto: mouse._id, quantidade: 2, precoUnitario: 100 }],
  precoTotal: 200,
  quantidadeTotal: 2,
}

function entrarComoCliente({ comId = true } = {}) {
  localStorage.setItem('serverest/userEmail', 'cliente@qa.com')
  localStorage.setItem('serverest/userToken', 'Bearer abc')
  if (comId) localStorage.setItem('serverest/userId', 'clienteDaLoja001')
}

const lista = () => JSON.parse(localStorage.getItem('serverest/listaDeCompras') ?? '[]')
const guardarLista = (itens: unknown[]) => localStorage.setItem('serverest/listaDeCompras', JSON.stringify(itens))

function abrir(caminho: string) {
  return render(<MemoryRouter initialEntries={[caminho]}><App /></MemoryRouter>)
}

beforeEach(() => { localStorage.clear(); entrarComoCliente() })
afterEach(() => vi.unstubAllGlobals())

describe('produtos', () => {
  test('mostra cada produto com preço, link para o detalhe e botão para a lista', async () => {
    apiFalsa({ 'GET /produtos': { status: 200, corpo: { quantidade: 2, produtos: [mouse, teclado] } } })
    abrir('/loja')
    const cartao = await screen.findByRole('article', { name: 'Mouse' })
    expect(within(cartao).getByText('R$ 100')).toBeTruthy()
    expect(within(cartao).getByRole('link', { name: 'Mouse' }).getAttribute('href')).toBe('/produtos/mouseDaLoja00001')
    expect(within(cartao).getByRole('button', { name: 'Adicionar à lista' })).toBeTruthy()

    const semEstoque = screen.getByRole('article', { name: 'Teclado' })
    expect((within(semEstoque).getByRole('button', { name: 'Sem estoque' }) as HTMLButtonElement).disabled).toBe(true)
  })

  test('a busca vai à API como ?nome= e diz quando nada combina', async () => {
    const chamadas = apiFalsa({
      'GET /produtos': [
        { status: 200, corpo: { quantidade: 1, produtos: [mouse] } },
        { status: 200, corpo: { quantidade: 0, produtos: [] } },
      ],
    })
    abrir('/loja')
    await screen.findByRole('article', { name: 'Mouse' })
    fireEvent.change(screen.getByLabelText('Buscar por nome'), { target: { value: 'cadeira' } })
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByText('Nenhum produto com "cadeira" no nome.')).toBeTruthy()
    expect(new URL(chamadas[1].url).search).toBe('?nome=cadeira')
  })

  test('Adicionar à lista avisa, soma a quantidade e atualiza o menu', async () => {
    apiFalsa({ 'GET /produtos': { status: 200, corpo: { quantidade: 1, produtos: [mouse] } } })
    abrir('/loja')
    const cartao = await screen.findByRole('article', { name: 'Mouse' })
    fireEvent.click(within(cartao).getByRole('button', { name: 'Adicionar à lista' }))
    fireEvent.click(within(cartao).getByRole('button', { name: 'Adicionar à lista' }))

    expect(screen.getByText('Mouse foi adicionado à lista de compras.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Lista de compras (2)' })).toBeTruthy()
    expect(lista()).toEqual([{ _id: mouse._id, nome: 'Mouse', preco: 100, quantidade: 2 }])
  })

  test('sem resposta da API, a vitrine diz isso', async () => {
    apiFalsa({ 'GET /produtos': new TypeError('Failed to fetch') })
    abrir('/loja')
    expect(await screen.findByText('Não foi possível falar com a API. Tente de novo.')).toBeTruthy()
  })
})

describe('detalhe do produto', () => {
  test('abre pela URL com descrição e estoque', async () => {
    apiFalsa({ 'GET /produtos/mouseDaLoja00001': { status: 200, corpo: mouse } })
    abrir('/produtos/mouseDaLoja00001')
    expect(await screen.findByRole('heading', { level: 1, name: 'Mouse' })).toBeTruthy()
    expect(screen.getByText('Em estoque: 5')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar à lista' }))
    expect(lista()).toHaveLength(1)
  })

  test('id que não existe mostra a mensagem da API e o caminho de volta', async () => {
    apiFalsa({ 'GET /produtos/naoExisteNaLoja1': { status: 400, corpo: { message: 'Produto não encontrado' } } })
    abrir('/produtos/naoExisteNaLoja1')
    expect(await screen.findByRole('heading', { name: 'Não foi possível abrir o produto' })).toBeTruthy()
    expect(screen.getByText('Produto não encontrado')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Voltar para os produtos' }).getAttribute('href')).toBe('/loja')
  })
})

describe('lista de compras', () => {
  test('vazia, leva à loja', () => {
    abrir('/lista')
    expect(screen.getByRole('link', { name: 'Escolha produtos na loja' }).getAttribute('href')).toBe('/loja')
  })

  test('muda a quantidade, recalcula o total e remove um item', () => {
    guardarLista([{ ...mouse, quantidade: 1 }, { ...teclado, quantidade: 1 }])
    abrir('/lista')
    fireEvent.change(screen.getByLabelText('Quantidade de Mouse'), { target: { value: '3' } })
    expect(screen.getByText('Total: R$ 550')).toBeTruthy()

    fireEvent.click(within(screen.getByRole('row', { name: /Teclado/ })).getByRole('button', { name: 'Remover' }))
    expect(screen.getByText('Total: R$ 300')).toBeTruthy()
    expect(lista()).toEqual([{ ...mouse, quantidade: 3 }])
  })

  test('Criar carrinho manda a lista com o token, limpa a lista e abre o carrinho', async () => {
    guardarLista([{ _id: mouse._id, nome: 'Mouse', preco: 100, quantidade: 2 }])
    const chamadas = apiFalsa({
      'POST /carrinhos': { status: 201, corpo: { message: 'Cadastro realizado com sucesso', _id: carrinho._id } },
      'GET /carrinhos': { status: 200, corpo: { quantidade: 1, carrinhos: [carrinho] } },
      'GET /produtos/mouseDaLoja00001': { status: 200, corpo: mouse },
    })
    abrir('/lista')
    fireEvent.click(screen.getByRole('button', { name: 'Criar carrinho' }))

    expect(await screen.findByRole('heading', { name: 'Carrinho' })).toBeTruthy()
    expect(chamadas[0].corpo).toEqual({ produtos: [{ idProduto: mouse._id, quantidade: 2 }] })
    expect(chamadas[0].headers.Authorization).toBe('Bearer abc')
    expect(lista()).toEqual([])
  })

  test('a recusa da API aparece e a lista fica como estava', async () => {
    guardarLista([{ _id: mouse._id, nome: 'Mouse', preco: 100, quantidade: 9 }])
    apiFalsa({ 'POST /carrinhos': { status: 400, corpo: { message: 'Produto não possui quantidade suficiente', item: {} } } })
    abrir('/lista')
    fireEvent.click(screen.getByRole('button', { name: 'Criar carrinho' }))

    expect(await screen.findByText('Produto não possui quantidade suficiente')).toBeTruthy()
    expect(lista()).toHaveLength(1)
  })
})

describe('carrinho', () => {
  test('mostra o carrinho da API com os nomes e os totais dela', async () => {
    const chamadas = apiFalsa({
      'GET /carrinhos': { status: 200, corpo: { quantidade: 1, carrinhos: [carrinho] } },
      'GET /produtos/mouseDaLoja00001': { status: 200, corpo: mouse },
    })
    abrir('/carrinho')
    const linha = await screen.findByRole('row', { name: /Mouse/ })
    expect(within(linha).getByText('R$ 200')).toBeTruthy()
    expect(screen.getByText('Preço total').nextElementSibling?.textContent).toBe('R$ 200')
    expect(new URL(chamadas[0].url).search).toBe('?idUsuario=clienteDaLoja001')
  })

  test('sem o id na sessão, acha o usuário pelo e-mail', async () => {
    localStorage.removeItem('serverest/userId')
    const chamadas = apiFalsa({
      'GET /usuarios': { status: 200, corpo: { quantidade: 1, usuarios: [{ _id: 'clienteDaLoja001', nome: 'C', email: 'cliente@qa.com', password: 'x', administrador: 'false' }] } },
      'GET /carrinhos': { status: 200, corpo: { quantidade: 0, carrinhos: [] } },
    })
    abrir('/carrinho')
    expect(await screen.findByText(/Você não tem carrinho/)).toBeTruthy()
    expect(new URL(chamadas[1].url).search).toBe('?idUsuario=clienteDaLoja001')
  })

  test.each([
    ['Concluir compra', 'DELETE /carrinhos/concluir-compra', 'Registro excluído com sucesso'],
    ['Cancelar compra', 'DELETE /carrinhos/cancelar-compra', 'Registro excluído com sucesso. Estoque dos produtos reabastecido'],
  ])('%s chama a API, mostra a mensagem dela e o carrinho some', async (botao, rota, mensagem) => {
    const chamadas = apiFalsa({
      'GET /carrinhos': [
        { status: 200, corpo: { quantidade: 1, carrinhos: [carrinho] } },
        { status: 200, corpo: { quantidade: 0, carrinhos: [] } },
      ],
      'GET /produtos/mouseDaLoja00001': { status: 200, corpo: mouse },
      [rota]: { status: 200, corpo: { message: mensagem } },
    })
    abrir('/carrinho')
    fireEvent.click(await screen.findByRole('button', { name: botao }))

    expect(await screen.findByText(mensagem)).toBeTruthy()
    expect(await screen.findByText(/Você não tem carrinho/)).toBeTruthy()
    expect(chamadas.find(c => c.rota === rota)?.headers.Authorization).toBe('Bearer abc')
  })
})

describe('acessibilidade', () => {
  test.each([
    ['/loja', 'article'],
    ['/produtos/mouseDaLoja00001', 'heading'],
    ['/lista', 'row'],
    ['/carrinho', 'row'],
  ])('%s com dados não tem violação detectável pelo axe', async (caminho, papel) => {
    guardarLista([{ _id: mouse._id, nome: 'Mouse', preco: 100, quantidade: 1 }])
    apiFalsa({
      'GET /produtos': { status: 200, corpo: { quantidade: 1, produtos: [mouse] } },
      'GET /produtos/mouseDaLoja00001': { status: 200, corpo: mouse },
      'GET /carrinhos': { status: 200, corpo: { quantidade: 1, carrinhos: [carrinho] } },
    })
    const { container } = abrir(caminho)
    await screen.findAllByRole(papel, { name: /Mouse/ })
    expect(await violacoesDeAcessibilidade(container)).toEqual([])
  })
})
