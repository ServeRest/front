// Chaves simples e legíveis: as receitas de "Preparar dados" mostram como entrar gravando-as direto, sem passar
// pela tela (cy.window, addInitScript).
export const CHAVE = {
  email: 'serverest/userEmail',
  token: 'serverest/userToken',
  nome: 'serverest/userNome',
  id: 'serverest/userId',
  lista: 'serverest/listaDeCompras',
} as const

type Sessao = { email: string, token: string, id?: string, nome?: string }

export function salvarSessao({ email, token, id, nome }: Sessao) {
  localStorage.setItem(CHAVE.email, email)
  localStorage.setItem(CHAVE.token, token)
  if (id) localStorage.setItem(CHAVE.id, id)
  if (nome) localStorage.setItem(CHAVE.nome, nome)
}

export function lerSessao() {
  return {
    email: localStorage.getItem(CHAVE.email),
    token: localStorage.getItem(CHAVE.token),
    nome: localStorage.getItem(CHAVE.nome),
    id: localStorage.getItem(CHAVE.id),
  }
}

// Sair apaga também a lista de compras: a próxima pessoa no mesmo navegador não herda a lista de outra.
export function encerrarSessao() {
  Object.values(CHAVE).forEach(chave => localStorage.removeItem(chave))
}
