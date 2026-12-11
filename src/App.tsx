import { Navigate, Route, Routes } from 'react-router'
import BarraSuperior from './BarraSuperior'
import Rodape from './componentes/Rodape'
import ExigeSessao from './componentes/ExigeSessao'
import CadastroDeProduto from './paginas/admin/CadastroDeProduto'
import CadastroDeUsuario from './paginas/admin/CadastroDeUsuario'
import HomeAdmin from './paginas/admin/HomeAdmin'
import ListaDeProdutos from './paginas/admin/ListaDeProdutos'
import ListaDeUsuarios from './paginas/admin/ListaDeUsuarios'
import Relatorios from './paginas/admin/Relatorios'
import Cadastro from './paginas/Cadastro'
import EmConstrucao from './paginas/EmConstrucao'
import Login from './paginas/Login'

// As rotas mantêm os caminhos do front antigo: as suítes existentes visitam essas URLs diretamente.
export default function App() {
  return (
    <>
      <BarraSuperior />
      <main id="conteudo" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastrarusuarios" element={<Cadastro />} />
          <Route path="/home" element={<ExigeSessao><EmConstrucao titulo="Home" /></ExigeSessao>} />
          <Route path="/admin/home" element={<ExigeSessao><HomeAdmin /></ExigeSessao>} />
          <Route path="/admin/cadastrarusuarios" element={<ExigeSessao><CadastroDeUsuario /></ExigeSessao>} />
          <Route path="/admin/listarusuarios" element={<ExigeSessao><ListaDeUsuarios /></ExigeSessao>} />
          <Route path="/admin/cadastrarprodutos" element={<ExigeSessao><CadastroDeProduto /></ExigeSessao>} />
          <Route path="/admin/listarprodutos" element={<ExigeSessao><ListaDeProdutos /></ExigeSessao>} />
          <Route path="/admin/relatorios" element={<ExigeSessao><Relatorios /></ExigeSessao>} />
          <Route path="*" element={<EmConstrucao titulo="Página não encontrada" />} />
        </Routes>
      </main>
      <Rodape />
    </>
  )
}
