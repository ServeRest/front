import type { ReactNode } from 'react'
import Alertas from './Alertas'
import type { EstadoDaLista } from './useLista'

type Linha = { chave: string, testid: string, celulas: string[], acoes: ReactNode }

type Props<T> = {
  estado: EstadoDaLista<T>
  legenda: string
  vazia: string
  colunas: string[]
  linha: (item: T) => Linha
}

// Lista do administrador com os três estados que a tela antiga não tinha: carregando, erro e vazia.
export default function Tabela<T>({ estado, legenda, vazia, colunas, linha }: Props<T>) {
  if (estado.tipo === 'carregando') return <p role="status">Carregando...</p>
  if (estado.tipo === 'erro') return <Alertas tipo="erro" mensagens={estado.mensagens} />
  if (!estado.itens.length) return <p className="vazia">{vazia}</p>
  return (
    <div className="tabela-rolagem">
      <table className="tabela">
        <caption className="sr-only">{legenda}</caption>
        <thead>
          <tr>{colunas.map(c => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {estado.itens.map(item => {
            const { chave, testid, celulas, acoes } = linha(item)
            return (
              <tr key={chave} data-testid={testid}>
                {celulas.map((c, i) => <td key={i}>{c}</td>)}
                <td><div className="acoes">{acoes}</div></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
