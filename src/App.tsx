import BarraSuperior from './BarraSuperior'

export default function App() {
  return (
    <>
      <BarraSuperior />
      <main id="conteudo" tabIndex={-1}>
        <h1>Pratique E2E</h1>
        <p>
          O front novo do ServeRest está em construção. Enquanto isso, o front atual continua em{' '}
          <a href="https://front.serverest.dev">front.serverest.dev</a> e a API em{' '}
          <a href="https://serverest.dev">serverest.dev</a>.
        </p>
      </main>
    </>
  )
}
