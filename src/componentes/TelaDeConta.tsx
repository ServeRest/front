import type { ReactNode } from 'react'

type Props = {
  titulo: string
  subtitulo: string
  // O primeiro teste que a pessoa escreveria contra esta tela, por papel e rótulo, como o site ensina.
  exemplo: string[]
  children: ReactNode
}

// Login e cadastro em duas colunas: à esquerda, o que é o site e um teste de exemplo; à direita, o formulário.
// Quem chega pela primeira vez entende para que serve a loja antes de criar a conta.
export default function TelaDeConta({ titulo, subtitulo, exemplo, children }: Props) {
  return (
    <div className="tela-conta">
      <aside className="explica" aria-labelledby="explica-titulo">
        <h2 id="explica-titulo">Uma loja de mentira para praticar testes de verdade</h2>
        <p>
          Automatize login, cadastro, carrinho e administração com Cypress, Playwright ou o que preferir. A API por
          trás é o ServeRest.
        </p>
        <ol>
          <li>Crie uma conta de teste ou use a sua</li>
          <li>Escreva o primeiro teste contra esta tela</li>
          <li>Prepare os dados pela API e deixe os testes rápidos</li>
        </ol>
        <pre className="exemplo" aria-label="Exemplo de teste em Playwright"><code>{exemplo.join('\n')}</code></pre>
      </aside>
      <div className="lado-form">
        <section className="cartao">
          <h1>{titulo}</h1>
          <p className="subtitulo">{subtitulo}</p>
          {children}
        </section>
      </div>
    </div>
  )
}
