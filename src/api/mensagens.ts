import { ErroDaApi } from './cliente'

// Como no front antigo: só a primeira letra maiúscula ("email é obrigatório" vira "Email é obrigatório").
// As suítes existentes conferem o texto assim.
function capitalizar(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase()
}

export function mensagensDoErro(erro: unknown): string[] {
  if (erro instanceof ErroDaApi) return erro.mensagens.map(capitalizar)
  return ['Não foi possível falar com a API. Tente de novo.']
}
