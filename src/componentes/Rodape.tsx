import { API_URL } from '../api/cliente'

export default function Rodape() {
  return (
    <footer className="rodape">
      <nav aria-label="Links do ServeRest">
        <a href={`${API_URL}/swagger`}>Swagger</a>
        <a href={API_URL}>Lab da API</a>
        <a href={`${API_URL}/status`}>Status</a>
        <a href="https://github.com/ServeRest/front">Repositório no GitHub</a>
      </nav>
    </footer>
  )
}
