import { API_URL } from './api/cliente'

// Barra do topo na família visual do serverest.dev: preta, com a faixa roxa embaixo. Reimplementada aqui de
// propósito, sem código compartilhado com a barra do lab (que depende das chaves de localStorage dele).
export default function BarraSuperior() {
  return (
    <header className="barra">
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <div className="barra-linha">
        <a className="marca" href="/" aria-label="Pratique E2E, página inicial do ServeRest">
          <span className="logo" aria-hidden="true" />
          <span className="produto">Pratique E2E</span>
        </a>
        <nav className="outros-sites" aria-label="Outros sites do ServeRest">
          <a href={API_URL}>Lab da API</a>
          <a href={`${API_URL}/status`}>Status</a>
        </nav>
      </div>
      <div className="faixa" />
    </header>
  )
}
