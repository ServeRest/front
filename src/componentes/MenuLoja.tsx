import { NavLink, useNavigate } from 'react-router'
import { useListaDeCompras } from '../listaDeCompras'
import { encerrarSessao } from '../sessao'

export default function MenuLoja() {
  const navegar = useNavigate()
  const itens = useListaDeCompras().reduce((total, item) => total + item.quantidade, 0)
  function sair() {
    encerrarSessao()
    navegar('/entrar')
  }
  return (
    <nav className="menu-admin" aria-label="Loja">
      <ul>
        <li><NavLink to="/loja" end>Produtos</NavLink></li>
        <li><NavLink to="/lista">Lista de compras ({itens})</NavLink></li>
        <li><NavLink to="/carrinho">Carrinho</NavLink></li>
      </ul>
      <button type="button" className="sair" onClick={sair}>Sair</button>
    </nav>
  )
}
