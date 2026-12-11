import { Navigate, Route, Routes } from 'react-router'
import BarraSuperior from './BarraSuperior'
import Rodape from './componentes/Rodape'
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
          <Route path="/home" element={<EmConstrucao titulo="Home" />} />
          <Route path="/admin/home" element={<EmConstrucao titulo="Home do administrador" />} />
          <Route path="*" element={<EmConstrucao titulo="Página não encontrada" />} />
        </Routes>
      </main>
      <Rodape />
    </>
  )
}
