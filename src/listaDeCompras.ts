import { useSyncExternalStore } from 'react'
import { CHAVE } from './sessao'

export type ItemDaLista = { _id: string, nome: string, preco: number, quantidade: number }

// A lista fica só no navegador: a API não tem lista, só o carrinho, que é criado inteiro de uma vez a partir dela.
const avisos = new Set<() => void>()
let guardada: string | null = null
let lida: ItemDaLista[] = []

function ler(): ItemDaLista[] {
  const texto = localStorage.getItem(CHAVE.lista)
  if (texto !== guardada) {
    guardada = texto
    try {
      lida = texto ? JSON.parse(texto) : []
    } catch {
      lida = []
    }
  }
  return lida
}

function gravar(itens: ItemDaLista[]) {
  if (itens.length) localStorage.setItem(CHAVE.lista, JSON.stringify(itens))
  else localStorage.removeItem(CHAVE.lista)
  avisos.forEach(avisar => avisar())
}

function assinar(avisar: () => void) {
  avisos.add(avisar)
  window.addEventListener('storage', avisar)
  return () => {
    avisos.delete(avisar)
    window.removeEventListener('storage', avisar)
  }
}

export const listaDeCompras = {
  adicionar({ _id, nome, preco }: Omit<ItemDaLista, 'quantidade'>) {
    const itens = ler()
    const existente = itens.find(item => item._id === _id)
    gravar(existente
      ? itens.map(item => (item._id === _id ? { ...item, quantidade: item.quantidade + 1 } : item))
      : [...itens, { _id, nome, preco, quantidade: 1 }])
  },
  alterarQuantidade(_id: string, quantidade: number) {
    gravar(ler().map(item => (item._id === _id ? { ...item, quantidade } : item)))
  },
  remover(_id: string) {
    gravar(ler().filter(item => item._id !== _id))
  },
  limpar() {
    gravar([])
  },
}

export function useListaDeCompras() {
  return useSyncExternalStore(assinar, ler)
}
