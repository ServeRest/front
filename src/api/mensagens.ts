import { ErroDaApi } from './cliente'

// O texto exato da API: o teste de E2E e o teste de API conferem a mesma mensagem.
export function mensagensDoErro(erro: unknown): string[] {
  if (erro instanceof ErroDaApi) return erro.mensagens
  return ['Não foi possível falar com a API. Tente de novo.']
}
