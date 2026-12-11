export const API_PADRAO = 'https://serverest.dev'

export type Usuario = {
  _id: string
  nome: string
  email: string
  password: string
  administrador: 'true' | 'false'
}

export class ErroDaApi extends Error {
  readonly status: number
  // Todas as mensagens do corpo, na ordem da API: a validação devolve uma por campo (email, password...).
  readonly mensagens: string[]

  constructor(status: number, mensagem: string, mensagens: string[] = [mensagem]) {
    super(mensagem)
    this.name = 'ErroDaApi'
    this.status = status
    this.mensagens = mensagens
  }
}

// Um erro pode chegar sem JSON (HTML de um proxy, por exemplo); a tela ainda precisa do status.
async function lerResposta<T>(resposta: Response): Promise<T> {
  const texto = await resposta.text()
  let corpo: Record<string, unknown> | undefined
  try {
    corpo = JSON.parse(texto)
  } catch {
    corpo = undefined
  }
  if (!resposta.ok) {
    const mensagens = Object.values(corpo ?? {}).filter((valor): valor is string => typeof valor === 'string')
    const principal = typeof corpo?.message === 'string' ? corpo.message : mensagens[0] ?? `Erro ${resposta.status}`
    throw new ErroDaApi(resposta.status, principal, mensagens.length ? mensagens : [principal])
  }
  if (corpo === undefined) throw new ErroDaApi(resposta.status, 'Resposta da API sem JSON')
  return corpo as T
}

// Campo que a pessoa não tocou vai como undefined e some do JSON: a API então responde "é obrigatório", e campo
// apagado responde "não pode ficar em branco". As duas mensagens são casos de teste diferentes.
export type NovoUsuario = {
  nome?: string
  email?: string
  password?: string
  administrador: boolean
}

export type Produto = {
  _id: string
  nome: string
  preco: number
  descricao: string
  quantidade: number
  imagem?: string
}

// Os campos chegam do formulário como texto. A API recusa preço e quantidade em texto, então viram número; campo
// vazio segue vazio para a API apontar o que falta.
export type NovoProduto = {
  nome?: string
  preco?: string
  descricao?: string
  quantidade?: string
  imagem?: string
}

export type ItemDoCarrinho = { idProduto: string, quantidade: number, precoUnitario: number }

export type Carrinho = {
  _id: string
  idUsuario: string
  produtos: ItemDoCarrinho[]
  precoTotal: number
  quantidadeTotal: number
}

const paraNumero = (valor?: string) => (valor === undefined || valor === '' ? valor : Number(valor))

export function criarClienteDaApi(baseUrl: string = API_PADRAO) {
  return {
    async login(email?: string, password?: string): Promise<string> {
      const resposta = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const { authorization } = await lerResposta<{ authorization: string }>(resposta)
      return authorization
    },

    // Busca só o usuário do e-mail, sem baixar a lista inteira.
    async buscarUsuarioPorEmail(email: string): Promise<Usuario | null> {
      const resposta = await fetch(`${baseUrl}/usuarios?${new URLSearchParams({ email })}`)
      const { usuarios } = await lerResposta<{ quantidade: number, usuarios: Usuario[] }>(resposta)
      return usuarios[0] ?? null
    },

    // Devolve o _id: a sessão guarda o id para achar o carrinho da pessoa depois.
    async cadastrarUsuario({ administrador, ...dados }: NovoUsuario): Promise<string> {
      const resposta = await fetch(`${baseUrl}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...dados, administrador: String(administrador) }),
      })
      const { _id } = await lerResposta<{ message: string, _id: string }>(resposta)
      return _id
    },

    async listarUsuarios(): Promise<Usuario[]> {
      const { usuarios } = await lerResposta<{ quantidade: number, usuarios: Usuario[] }>(await fetch(`${baseUrl}/usuarios`))
      return usuarios
    },

    async excluirUsuario(id: string): Promise<string> {
      const resposta = await fetch(`${baseUrl}/usuarios/${encodeURIComponent(id)}`, { method: 'DELETE' })
      const { message } = await lerResposta<{ message: string }>(resposta)
      return message
    },

    // Com nome, a API filtra por parte do nome, sem diferenciar maiúsculas.
    async listarProdutos(nome?: string): Promise<Produto[]> {
      const busca = nome ? `?${new URLSearchParams({ nome })}` : ''
      const { produtos } = await lerResposta<{ quantidade: number, produtos: Produto[] }>(await fetch(`${baseUrl}/produtos${busca}`))
      return produtos
    },

    async buscarProduto(id: string): Promise<Produto> {
      return lerResposta<Produto>(await fetch(`${baseUrl}/produtos/${encodeURIComponent(id)}`))
    },

    async cadastrarProduto(token: string, { preco, quantidade, imagem, ...dados }: NovoProduto): Promise<string> {
      const resposta = await fetch(`${baseUrl}/produtos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: token },
        body: JSON.stringify({
          ...dados,
          preco: paraNumero(preco),
          quantidade: paraNumero(quantidade),
          imagem: imagem || undefined,
        }),
      })
      const { message } = await lerResposta<{ message: string, _id: string }>(resposta)
      return message
    },

    async criarCarrinho(token: string, produtos: { idProduto: string, quantidade: number }[]): Promise<string> {
      const resposta = await fetch(`${baseUrl}/carrinhos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: token },
        body: JSON.stringify({ produtos }),
      })
      const { message } = await lerResposta<{ message: string, _id: string }>(resposta)
      return message
    },

    // A API permite um carrinho por usuário; a lista vem vazia quando ele não tem.
    async buscarCarrinhoDoUsuario(idUsuario: string): Promise<Carrinho | null> {
      const resposta = await fetch(`${baseUrl}/carrinhos?${new URLSearchParams({ idUsuario })}`)
      const { carrinhos } = await lerResposta<{ quantidade: number, carrinhos: Carrinho[] }>(resposta)
      return carrinhos[0] ?? null
    },

    async concluirCompra(token: string): Promise<string> {
      const resposta = await fetch(`${baseUrl}/carrinhos/concluir-compra`, { method: 'DELETE', headers: { Authorization: token } })
      const { message } = await lerResposta<{ message: string }>(resposta)
      return message
    },

    async cancelarCompra(token: string): Promise<string> {
      const resposta = await fetch(`${baseUrl}/carrinhos/cancelar-compra`, { method: 'DELETE', headers: { Authorization: token } })
      const { message } = await lerResposta<{ message: string }>(resposta)
      return message
    },

    async excluirProduto(token: string, id: string): Promise<string> {
      const resposta = await fetch(`${baseUrl}/produtos/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: token },
      })
      const { message } = await lerResposta<{ message: string }>(resposta)
      return message
    },
  }
}

// Endereço da API em uso: o serverest.dev, ou outro (uma API local, por exemplo) passado em VITE_API_URL.
// A barra usa o mesmo endereço nos links do Lab e do Status, para não misturar a API local com a pública.
export const API_URL: string = import.meta.env.VITE_API_URL ?? API_PADRAO

export const api = criarClienteDaApi(API_URL)
