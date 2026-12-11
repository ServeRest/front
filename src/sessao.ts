// Chaves simples e legíveis: as receitas de "Preparar dados" mostram como entrar gravando-as direto, sem passar
// pela tela (cy.window, addInitScript).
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

export function encerrarSessao() {
  Object.values(CHAVE).forEach(chave => localStorage.removeItem(chave))
}
