import { Link } from 'react-router'
import PaginaAdmin from '../../componentes/PaginaAdmin'
import { lerSessao } from '../../sessao'

const CARTOES = [
  { titulo: 'Usuários', texto: 'Veja quem está cadastrado e exclua quem não precisa mais.', rota: '/admin/usuarios', acao: 'Ver usuários' },
  { titulo: 'Novo usuário', texto: 'Cadastre um cliente ou outro administrador.', rota: '/admin/usuarios/novo', acao: 'Cadastrar usuário' },
  { titulo: 'Produtos', texto: 'Veja os produtos da loja e exclua os que não quer mais.', rota: '/admin/produtos', acao: 'Ver produtos' },
  { titulo: 'Novo produto', texto: 'Cadastre um produto com preço e quantidade em estoque.', rota: '/admin/produtos/novo', acao: 'Cadastrar produto' },
]

export default function HomeAdmin() {
  const { nome } = lerSessao()
  return (
    <PaginaAdmin titulo="Administração">
      <p className="lead">{nome ? `Olá, ${nome}. ` : ''}Cadastre e gerencie os usuários e os produtos da loja.</p>
      <ul className="cartoes">
        {CARTOES.map(c => (
          <li key={c.rota} className="cartao-acao">
            <h2>{c.titulo}</h2>
            <p>{c.texto}</p>
            <Link className="botao" to={c.rota}>{c.acao}</Link>
          </li>
        ))}
      </ul>
    </PaginaAdmin>
  )
}
