import { useState } from 'react'
import { Link } from 'react-router'
import { api, type Carrinho as CarrinhoDaApi, type Produto } from '../../api/cliente'
import { mensagensDoErro } from '../../api/mensagens'
import Alertas from '../../componentes/Alertas'
import PaginaLoja from '../../componentes/PaginaLoja'
import { useLista } from '../../componentes/useLista'
import { emReais } from '../../formato'
import { lerSessao } from '../../sessao'

type Aberto = { carrinho: CarrinhoDaApi, nomes: Record<string, string> }

// Sessão gravada à mão pode vir sem o id; o e-mail basta para achá-lo.
async function idDoUsuario() {
  const { id, email } = lerSessao()
  if (id) return id
  const usuario = email ? await api.buscarUsuarioPorEmail(email) : null
  return usuario?._id ?? ''
}

// O carrinho vem da API, não da lista: preço unitário e totais são os que ela calculou.
async function buscar(): Promise<Aberto[]> {
  const carrinho = await api.buscarCarrinhoDoUsuario(await idDoUsuario())
  if (!carrinho) return []
  const produtos = await Promise.all(carrinho.produtos.map(item => api.buscarProduto(item.idProduto)))
  const nomes = Object.fromEntries(produtos.map((produto: Produto) => [produto._id, produto.nome]))
  return [{ carrinho, nomes }]
}

export default function Carrinho() {
  const { estado, recarregar } = useLista<Aberto>(buscar)
  const [resultado, setResultado] = useState<{ tipo: 'erro' | 'sucesso', mensagens: string[] }>()
  const [tentativa, setTentativa] = useState(0)
  const [enviando, setEnviando] = useState(false)

  async function encerrar(acao: (token: string) => Promise<string>) {
    setEnviando(true)
    setTentativa(tentativa + 1)
    try {
      setResultado({ tipo: 'sucesso', mensagens: [await acao(lerSessao().token ?? '')] })
      recarregar()
    } catch (erro) {
      setResultado({ tipo: 'erro', mensagens: mensagensDoErro(erro) })
    }
    setEnviando(false)
  }

  return (
    <PaginaLoja titulo="Carrinho">
      {resultado && <Alertas key={tentativa} tipo={resultado.tipo} mensagens={resultado.mensagens} />}
      {estado.tipo === 'carregando' && <p role="status">Carregando...</p>}
      {estado.tipo === 'erro' && <Alertas tipo="erro" mensagens={estado.mensagens} />}
      {estado.tipo === 'pronta' && !estado.itens.length && (
        <p className="vazia">Você não tem carrinho. <Link to="/lista">Monte uma lista de compras</Link> e crie o carrinho a partir dela.</p>
      )}
      {estado.tipo === 'pronta' && estado.itens.map(({ carrinho, nomes }) => (
        <div key={carrinho._id}>
          <div className="tabela-rolagem">
            <table className="tabela">
              <caption className="sr-only">Produtos no carrinho</caption>
              <thead>
                <tr><th scope="col">Produto</th><th scope="col">Preço unitário</th><th scope="col">Quantidade</th><th scope="col">Subtotal</th></tr>
              </thead>
              <tbody>
                {carrinho.produtos.map(item => (
                  <tr key={item.idProduto}>
                    <td>{nomes[item.idProduto] ?? item.idProduto}</td>
                    <td>{emReais(item.precoUnitario)}</td>
                    <td>{item.quantidade}</td>
                    <td>{emReais(item.precoUnitario * item.quantidade)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="totais">
            <dt>Quantidade total</dt><dd>{carrinho.quantidadeTotal}</dd>
            <dt>Preço total</dt><dd>{emReais(carrinho.precoTotal)}</dd>
          </dl>
          <div className="acoes-lista">
            <button type="button" className="secundario" disabled={enviando} onClick={() => encerrar(api.cancelarCompra)}>Cancelar compra</button>
            <button type="button" className="primario" disabled={enviando} onClick={() => encerrar(api.concluirCompra)}>Concluir compra</button>
          </div>
        </div>
      ))}
    </PaginaLoja>
  )
}
