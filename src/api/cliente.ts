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

  constructor(status: number, mensagem: string) {
    super(mensagem)
    this.name = 'ErroDaApi'
    this.status = status
  }
}

// Um erro pode chegar sem JSON (HTML de um proxy, por exemplo); a tela ainda precisa do status.
async function lerResposta<T>(resposta: Response): Promise<T> {
  const texto = await resposta.text()
  let corpo: { message?: string } | undefined
  try {
    corpo = JSON.parse(texto)
  } catch {
    corpo = undefined
  }
  if (!resposta.ok) throw new ErroDaApi(resposta.status, corpo?.message ?? `Erro ${resposta.status}`)
  if (corpo === undefined) throw new ErroDaApi(resposta.status, 'Resposta da API sem JSON')
  return corpo as T
}

export function criarClienteDaApi(baseUrl: string = API_PADRAO) {
  return {
    async login(email: string, password: string): Promise<string> {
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
  }
}
