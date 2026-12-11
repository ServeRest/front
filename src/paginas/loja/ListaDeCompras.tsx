import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../../api/cliente'
import { mensagensDoErro } from '../../api/mensagens'
import Alertas from '../../componentes/Alertas'
import PaginaLoja from '../../componentes/PaginaLoja'
import { emReais } from '../../formato'
import { listaDeCompras, useListaDeCompras } from '../../listaDeCompras'
import { lerSessao } from '../../sessao'

// A quantidade não é limitada ao estoque aqui: quem decide é a API, ao criar o carrinho, e a mensagem dela aparece.
export default function ListaDeCompras() {
  const navegar = useNavigate()
  const itens = useListaDeCompras()
  const [erros, setErros] = useState<string[]>([])
  const [tentativa, setTentativa] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const total = itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0)

  async function criarCarrinho() {
    setEnviando(true)
    setTentativa(tentativa + 1)
    try {
      await api.criarCarrinho(lerSessao().token ?? '', itens.map(({ _id, quantidade }) => ({ idProduto: _id, quantidade })))
      listaDeCompras.limpar()
      navegar('/carrinho')
    } catch (erro) {
      setErros(mensagensDoErro(erro))
      setEnviando(false)
    }
  }

  if (!itens.length) {
    return (
      <PaginaLoja titulo="Lista de compras">
        <p className="vazia">Sua lista está vazia. <Link to="/loja">Escolha produtos na loja</Link>.</p>
      </PaginaLoja>
    )
  }

  return (
    <PaginaLoja titulo="Lista de compras">
      <p className="lead">A lista fica só neste navegador. Criar o carrinho manda a lista inteira para a API de uma vez.</p>
      <Alertas key={tentativa} tipo="erro" mensagens={erros} />
      <div className="tabela-rolagem">
        <table className="tabela">
          <caption className="sr-only">Produtos na lista de compras</caption>
          <thead>
            <tr><th scope="col">Produto</th><th scope="col">Preço</th><th scope="col">Quantidade</th><th scope="col">Subtotal</th><th scope="col">Ações</th></tr>
          </thead>
          <tbody>
            {itens.map(item => (
              <tr key={item._id}>
                <td>{item.nome}</td>
                <td>{emReais(item.preco)}</td>
                <td>
                  <input className="quantidade" type="number" min={1} value={item.quantidade}
                    aria-label={`Quantidade de ${item.nome}`}
                    onChange={e => listaDeCompras.alterarQuantidade(item._id, Number(e.target.value))} />
                </td>
                <td>{emReais(item.preco * item.quantidade)}</td>
                <td><div className="acoes"><button type="button" className="perigo" onClick={() => listaDeCompras.remover(item._id)}>Remover</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="total">Total: {emReais(total)}</p>
      <div className="acoes-lista">
        <button type="button" className="secundario" onClick={() => listaDeCompras.limpar()}>Limpar lista</button>
        <button type="button" className="primario" onClick={criarCarrinho} disabled={enviando}>Criar carrinho</button>
      </div>
    </PaginaLoja>
  )
}
