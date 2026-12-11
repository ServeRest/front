import { useCallback, useEffect, useState } from 'react'
import { mensagensDoErro } from '../api/mensagens'

export type EstadoDaLista<T> =
  | { tipo: 'carregando' }
  | { tipo: 'erro', mensagens: string[] }
  | { tipo: 'pronta', itens: T[] }

// Busca a lista ao abrir a tela e de novo quando recarregar() é chamado (depois de excluir, por exemplo).
export function useLista<T>(buscar: () => Promise<T[]>) {
  const [estado, setEstado] = useState<EstadoDaLista<T>>({ tipo: 'carregando' })
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    let ativa = true
    buscar()
      .then(itens => { if (ativa) setEstado({ tipo: 'pronta', itens }) })
      .catch(erro => { if (ativa) setEstado({ tipo: 'erro', mensagens: mensagensDoErro(erro) }) })
    return () => { ativa = false }
  }, [buscar, versao])

  const recarregar = useCallback(() => setVersao(v => v + 1), [])
  return { estado, recarregar }
}
