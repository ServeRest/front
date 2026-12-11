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

// Campo que a pessoa não tocou vai como undefined e some do JSON, como no front antigo: a API então responde
// "é obrigatório" em vez de "não pode ficar em branco", e as suítes existentes conferem essa mensagem.
export type NovoUsuario = {
  nome?: string
  email?: string
  password?: string
  administrador: boolean
}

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

    // Busca só o usuário do e-mail: o front antigo baixava a lista inteira para achar um usuário.
    async buscarUsuarioPorEmail(email: string): Promise<Usuario | null> {
      const resposta = await fetch(`${baseUrl}/usuarios?${new URLSearchParams({ email })}`)
      const { usuarios } = await lerResposta<{ quantidade: number, usuarios: Usuario[] }>(resposta)
      return usuarios[0] ?? null
    },

    async cadastrarUsuario({ administrador, ...dados }: NovoUsuario): Promise<string> {
      const resposta = await fetch(`${baseUrl}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...dados, administrador: String(administrador) }),
      })
      const { message } = await lerResposta<{ message: string, _id: string }>(resposta)
      return message
    },
  }
}

// Endereço da API em uso: o serverest.dev, ou outro (uma API local, por exemplo) passado em VITE_API_URL.
// A barra usa o mesmo endereço nos links do Lab e do Status, para não misturar a API local com a pública.
export const API_URL: string = import.meta.env.VITE_API_URL ?? API_PADRAO

export const api = criarClienteDaApi(API_URL)
