import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import App from './App'
import { violacoesDeAcessibilidade } from './teste/acessibilidade'

function abrir(caminho: string) {
  return render(<MemoryRouter initialEntries={[caminho]}><App /></MemoryRouter>)
}

test('a raiz leva à tela de entrada', () => {
  abrir('/')
  expect(screen.getByRole('heading', { name: 'Entrar' })).toBeTruthy()
})

test('um caminho desconhecido mostra que a página não existe', () => {
  abrir('/nao-existe')
  expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'volte para a tela de entrada' }).getAttribute('href')).toBe('/entrar')
})

test.each(['/entrar', '/cadastro', '/nao-existe'])('%s não tem violação de acessibilidade detectável pelo axe', async (caminho) => {
  const { container } = abrir(caminho)
  expect(await violacoesDeAcessibilidade(container)).toEqual([])
})

test('o rodapé leva ao Swagger, ao Lab, ao Status e ao repositório', () => {
  abrir('/entrar')
  const rodape = screen.getByRole('navigation', { name: 'Links do ServeRest' })
  const links = [...rodape.querySelectorAll('a')].map(a => [a.textContent, a.getAttribute('href')])
  expect(links).toEqual([
    ['Swagger', 'https://serverest.dev/swagger'],
    ['Lab da API', 'https://serverest.dev'],
    ['Status', 'https://serverest.dev/status'],
    ['Repositório no GitHub', 'https://github.com/ServeRest/front'],
  ])
})
