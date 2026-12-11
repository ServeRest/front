import { Navigate, Route, Routes } from 'react-router'
import BarraSuperior from './BarraSuperior'
import Rodape from './componentes/Rodape'
import ExigeSessao from './componentes/ExigeSessao'
import CadastroDeProduto from './paginas/admin/CadastroDeProduto'
import CadastroDeUsuario from './paginas/admin/CadastroDeUsuario'
import HomeAdmin from './paginas/admin/HomeAdmin'
import ListaDeProdutos from './paginas/admin/ListaDeProdutos'
import ListaDeUsuarios from './paginas/admin/ListaDeUsuarios'
import Cadastro from './paginas/Cadastro'
import Carrinho from './paginas/loja/Carrinho'
import DetalheDoProduto from './paginas/loja/DetalheDoProduto'
import ListaDeCompras from './paginas/loja/ListaDeCompras'
import Loja from './paginas/loja/Loja'
import Login from './paginas/Login'
import NaoEncontrada from './paginas/NaoEncontrada'

// As rotas da área do admin seguem os recursos da API (/usuarios, /produtos), para quem pratica ligar a tela à
// chamada que ela faz.
export default function App() {
  return (
    <>
      <BarraSuperior />
      <main id="conteudo" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Navigate to="/entrar" replace />} />
          <Route path="/entrar" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/loja" element={<ExigeSessao><Loja /></ExigeSessao>} />
          <Route path="/produtos/:id" element={<ExigeSessao><DetalheDoProduto /></ExigeSessao>} />
          <Route path="/lista" element={<ExigeSessao><ListaDeCompras /></ExigeSessao>} />
          <Route path="/carrinho" element={<ExigeSessao><Carrinho /></ExigeSessao>} />
          <Route path="/admin" element={<ExigeSessao><HomeAdmin /></ExigeSessao>} />
          <Route path="/admin/usuarios" element={<ExigeSessao><ListaDeUsuarios /></ExigeSessao>} />
          <Route path="/admin/usuarios/novo" element={<ExigeSessao><CadastroDeUsuario /></ExigeSessao>} />
          <Route path="/admin/produtos" element={<ExigeSessao><ListaDeProdutos /></ExigeSessao>} />
          <Route path="/admin/produtos/novo" element={<ExigeSessao><CadastroDeProduto /></ExigeSessao>} />
          <Route path="*" element={<NaoEncontrada />} />
        </Routes>
      </main>
      <Rodape />
    </>
  )
}
