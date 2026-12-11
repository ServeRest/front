// As mesmas chaves do front antigo: suítes existentes entram pelo localStorage (cy.window, addInitScript) em
// vez de passar pela tela de login, e precisam continuar funcionando.
export const CHAVE = {
  email: 'serverest/userEmail',
  token: 'serverest/userToken',
  nome: 'serverest/userNome',
} as const

export function salvarSessao({ email, token, nome }: { email: string, token: string, nome?: string }) {
  localStorage.setItem(CHAVE.email, email)
  localStorage.setItem(CHAVE.token, token)
  if (nome) localStorage.setItem(CHAVE.nome, nome)
}

export function lerSessao() {
  return {
    email: localStorage.getItem(CHAVE.email),
    token: localStorage.getItem(CHAVE.token),
    nome: localStorage.getItem(CHAVE.nome),
  }
}

// O antigo limpava o localStorage inteiro no logout; as suítes que conferem isso continuam valendo.
export function encerrarSessao() {
  localStorage.clear()
}
