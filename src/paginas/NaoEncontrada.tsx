import { Link } from 'react-router'

export default function NaoEncontrada() {
  return (
    <section className="conteudo">
      <h1>Página não encontrada</h1>
      <p>Confira o endereço ou <Link to="/entrar">volte para a tela de entrada</Link>.</p>
    </section>
  )
}
