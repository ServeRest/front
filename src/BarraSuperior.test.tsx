import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import BarraSuperior from './BarraSuperior'
import { violacoesDeAcessibilidade } from './teste/acessibilidade'

test('leva ao conteúdo, à página inicial e aos outros sites do ServeRest', () => {
  render(<BarraSuperior />)
  expect(screen.getByRole('link', { name: 'Pular para o conteúdo' }).getAttribute('href')).toBe('#conteudo')
  expect(screen.getByRole('link', { name: 'Pratique E2E, página inicial do ServeRest' }).getAttribute('href')).toBe('/')
  const outros = screen.getByRole('navigation', { name: 'Outros sites do ServeRest' })
  expect(outros.querySelector('a[href="https://serverest.dev"]')?.textContent).toBe('Lab da API')
  expect(outros.querySelector('a[href="https://serverest.dev/status"]')?.textContent).toBe('Status')
})

test('a barra não tem violação de acessibilidade detectável pelo axe', async () => {
  const { container } = render(<BarraSuperior />)
  expect(await violacoesDeAcessibilidade(container)).toEqual([])
})
