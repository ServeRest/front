import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import App from './App'
import { violacoesDeAcessibilidade } from './teste/acessibilidade'

function abrir(caminho: string) {
  return render(<MemoryRouter initialEntries={[caminho]}><App /></MemoryRouter>)
}

test('a raiz leva ao login, como no front antigo', () => {
  abrir('/')
  expect(screen.getByRole('heading', { name: 'Login' })).toBeTruthy()
})

test('um caminho desconhecido mostra que a página não existe', () => {
  abrir('/nao-existe')
  expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeTruthy()
})

test.each(['/login', '/cadastrarusuarios'])('%s não tem violação de acessibilidade detectável pelo axe', async (caminho) => {
  const { container } = abrir(caminho)
  expect(await violacoesDeAcessibilidade(container)).toEqual([])
})
