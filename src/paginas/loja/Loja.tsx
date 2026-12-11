import { useCallback, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api, type Produto } from '../../api/cliente'
import Alertas from '../../componentes/Alertas'
import PaginaLoja from '../../componentes/PaginaLoja'
import { useLista } from '../../componentes/useLista'
import { emReais } from '../../formato'
import { listaDeCompras } from '../../listaDeCompras'

// A busca fica na URL (?nome=) e vai à API como o mesmo filtro: a tela e a chamada mostram a mesma coisa.
export default function Loja() {
  const [parametros, setParametros] = useSearchParams()
  const nome = parametros.get('nome') ?? ''
  const buscar = useCallback(() => api.listarProdutos(nome || undefined), [nome])
  const { estado } = useLista<Produto>(buscar)
  const [adicionado, setAdicionado] = useState<string>()

  function pesquisar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const termo = String(new FormData(evento.currentTarget).get('nome') ?? '').trim()
    setParametros(termo ? { nome: termo } : {})
  }

  function adicionar(produto: Produto) {
    listaDeCompras.adicionar(produto)
    setAdicionado(`${produto.nome} foi adicionado à lista de compras.`)
  }

  return (
    <PaginaLoja titulo="Produtos">
      <form className="busca" role="search" onSubmit={pesquisar}>
        <label htmlFor="busca">Buscar por nome</label>
        <input id="busca" name="nome" type="search" defaultValue={nome} key={nome} />
        <button className="secundario" type="submit">Buscar</button>
      </form>
      <p className="aviso" role="status">{adicionado}</p>
      {estado.tipo === 'carregando' && <p role="status">Carregando...</p>}
      {estado.tipo === 'erro' && <Alertas tipo="erro" mensagens={estado.mensagens} />}
      {estado.tipo === 'pronta' && !estado.itens.length && (
        <p className="vazia">{nome ? `Nenhum produto com "${nome}" no nome.` : 'Nenhum produto cadastrado.'}</p>
      )}
      {estado.tipo === 'pronta' && estado.itens.length > 0 && (
        <ul className="vitrine">
          {estado.itens.map(produto => (
            <li key={produto._id}>
              <article className="cartao-acao" aria-labelledby={`produto-${produto._id}`}>
                <h2 id={`produto-${produto._id}`}><Link to={`/produtos/${produto._id}`}>{produto.nome}</Link></h2>
                <p className="preco">{emReais(produto.preco)}</p>
                <p>{produto.descricao}</p>
                {produto.quantidade > 0
                  ? <button type="button" className="primario" onClick={() => adicionar(produto)}>Adicionar à lista</button>
                  : <button type="button" className="primario" disabled>Sem estoque</button>}
              </article>
            </li>
          ))}
        </ul>
      )}
    </PaginaLoja>
  )
}
