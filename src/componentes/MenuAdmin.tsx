import { NavLink, useNavigate } from 'react-router'
import { encerrarSessao } from '../sessao'

const ITENS = [
  { texto: 'Início', rota: '/admin' },
  { texto: 'Usuários', rota: '/admin/usuarios' },
  { texto: 'Novo usuário', rota: '/admin/usuarios/novo' },
  { texto: 'Produtos', rota: '/admin/produtos' },
  { texto: 'Novo produto', rota: '/admin/produtos/novo' },
]

export default function MenuAdmin() {
  const navegar = useNavigate()
  function sair() {
    encerrarSessao()
    navegar('/entrar')
  }
  return (
    <nav className="menu-admin" aria-label="Administração">
      <ul>
        {ITENS.map(item => (
          <li key={item.rota}><NavLink to={item.rota} end>{item.texto}</NavLink></li>
        ))}
      </ul>
      <button type="button" className="sair" onClick={sair}>Sair</button>
    </nav>
  )
}
