import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api, type Produto } from '../../api/cliente'
import { mensagensDoErro } from '../../api/mensagens'
import Alertas from '../../componentes/Alertas'
import PaginaLoja from '../../componentes/PaginaLoja'
import { emReais } from '../../formato'
import { listaDeCompras } from '../../listaDeCompras'

type Estado = { tipo: 'carregando' } | { tipo: 'erro', mensagens: string[] } | { tipo: 'pronto', produto: Produto }

// Abre direto pela URL: um link compartilhado ou um teste pode cair aqui sem passar pela vitrine.
export default function DetalheDoProduto() {
  const { id = '' } = useParams()
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' })
  const [adicionado, setAdicionado] = useState<string>()

  const carregar = useCallback(() => {
    let ativo = true
    api.buscarProduto(id)
      .then(produto => { if (ativo) setEstado({ tipo: 'pronto', produto }) })
      .catch(erro => { if (ativo) setEstado({ tipo: 'erro', mensagens: mensagensDoErro(erro) }) })
    return () => { ativo = false }
  }, [id])
  useEffect(carregar, [carregar])

  const voltar = <p><Link to="/loja">Voltar para os produtos</Link></p>
  if (estado.tipo === 'carregando') return <PaginaLoja titulo="Produto"><p role="status">Carregando...</p></PaginaLoja>
  if (estado.tipo === 'erro') {
    return (
      <PaginaLoja titulo="Não foi possível abrir o produto">
        <Alertas tipo="erro" mensagens={estado.mensagens} />
        {voltar}
      </PaginaLoja>
    )
  }

  const { produto } = estado
  return (
    <PaginaLoja titulo={produto.nome}>
      <div className="cartao detalhe">
        <p className="preco">{emReais(produto.preco)}</p>
        <p>{produto.descricao}</p>
        <p>Em estoque: {produto.quantidade}</p>
        {produto.quantidade > 0
          ? (
            <button type="button" className="primario" onClick={() => {
              listaDeCompras.adicionar(produto)
              setAdicionado(`${produto.nome} foi adicionado à lista de compras.`)
            }}>Adicionar à lista</button>
          )
          : <button type="button" className="primario" disabled>Sem estoque</button>}
        <p className="aviso" role="status">{adicionado}</p>
      </div>
      {voltar}
    </PaginaLoja>
  )
}
