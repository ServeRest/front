import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App'
import { violacoesDeAcessibilidade } from './teste/acessibilidade'

test('mostra o título e os links para o front atual e a API', () => {
  render(<App />)
  expect(screen.getByRole('heading', { level: 1, name: 'Pratique E2E' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'front.serverest.dev' }).getAttribute('href')).toBe('https://front.serverest.dev')
  expect(screen.getByRole('link', { name: 'serverest.dev' }).getAttribute('href')).toBe('https://serverest.dev')
})

test('não tem violação de acessibilidade detectável pelo axe', async () => {
  const { container } = render(<App />)
  expect(await violacoesDeAcessibilidade(container)).toEqual([])
})
