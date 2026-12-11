import { Link } from 'react-router'
import PaginaAdmin from '../../componentes/PaginaAdmin'
import { lerSessao } from '../../sessao'

// Títulos, textos e data-testid dos cartões são os do front antigo.
const CARTOES = [
  { titulo: 'Cadastrar Usuários', texto: 'Funcionalidade de cadastro de usuários para ter acesso ao ecommerce.', testid: 'cadastrarUsuarios', rota: '/admin/cadastrarusuarios', acao: 'Cadastrar' },
  { titulo: 'Listar Usuários', texto: 'Funcionalidade de listagem de usuários que estão cadastrados.', testid: 'listarUsuarios', rota: '/admin/listarusuarios', acao: 'Listar' },
  { titulo: 'Cadastrar Produtos', texto: 'Funcionalidade de cadastro de produtos para ser utilizado no ecommerce.', testid: 'cadastrarProdutos', rota: '/admin/cadastrarprodutos', acao: 'Cadastrar' },
  { titulo: 'Listar Produtos', texto: 'Funcionalidade de listagem de produtos que estão cadastrados.', testid: 'listarProdutos', rota: '/admin/listarprodutos', acao: 'Listar' },
  { titulo: 'Relatórios', texto: 'Funcionalidade de relatórios gerais do sistema de ecommerce.', testid: 'relatorios', rota: '/admin/relatorios', acao: 'Ver' },
]

export default function HomeAdmin() {
  const { nome } = lerSessao()
  return (
    <PaginaAdmin titulo={`Bem Vindo ${nome ?? ''}`.trim()}>
      <p className="lead">Este é seu sistema para administrar seu ecommerce.</p>
      <ul className="cartoes">
        {CARTOES.map(c => (
          <li key={c.rota} className="cartao-acao">
            <h2>{c.titulo}</h2>
            <p>{c.texto}</p>
            <Link className="botao" data-testid={c.testid} to={c.rota}>{c.acao}</Link>
          </li>
        ))}
      </ul>
    </PaginaAdmin>
  )
}
