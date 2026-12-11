import { NavLink, useNavigate } from 'react-router'
import { encerrarSessao } from '../sessao'

// Os data-testid são os do menu do front antigo.
const ITENS = [
  { testid: 'home', texto: 'Home', rota: '/admin/home' },
  { testid: 'cadastrar-usuarios', texto: 'Cadastrar Usuários', rota: '/admin/cadastrarusuarios' },
  { testid: 'listar-usuarios', texto: 'Listar Usuários', rota: '/admin/listarusuarios' },
  { testid: 'cadastrar-produtos', texto: 'Cadastrar Produtos', rota: '/admin/cadastrarprodutos' },
  { testid: 'listar-produtos', texto: 'Listar Produtos', rota: '/admin/listarprodutos' },
  { testid: 'link-relatorios', texto: 'Relatórios', rota: '/admin/relatorios' },
]

export default function MenuAdmin() {
  const navegar = useNavigate()
  function sair() {
    encerrarSessao()
    navegar('/login')
  }
  return (
    <nav className="menu-admin" aria-label="Administração">
      <ul>
        {ITENS.map(item => (
          <li key={item.rota}><NavLink data-testid={item.testid} to={item.rota} end>{item.texto}</NavLink></li>
        ))}
      </ul>
      <button data-testid="logout" type="button" className="sair" onClick={sair}>Logout</button>
    </nav>
  )
}
