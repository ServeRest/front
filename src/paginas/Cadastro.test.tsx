import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { apiFalsa } from '../teste/apiFalsa'
import Cadastro from './Cadastro'

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

function abrirCadastro() {
  render(
    <MemoryRouter initialEntries={['/cadastro']}>
      <Routes>
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/loja" element={<p>tela loja</p>} />
        <Route path="/admin" element={<p>tela admin</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

function preencher() {
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Beltrano' } })
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'beltrano@qa.com.br' } })
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'teste' } })
}

test('cadastra como administrador, entra e vai para /admin', async () => {
  const chamadas = apiFalsa({
    'POST /usuarios': { status: 201, corpo: { message: 'Cadastro realizado com sucesso', _id: 'x' } },
    'POST /login': { status: 200, corpo: { authorization: 'Bearer abc' } },
  })
  abrirCadastro()
  preencher()
  fireEvent.click(screen.getByLabelText('Administrador'))
  fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

  expect(await screen.findByText('tela admin')).toBeTruthy()
  expect(chamadas[0].corpo).toEqual({ nome: 'Beltrano', email: 'beltrano@qa.com.br', password: 'teste', administrador: 'true' })
  expect(localStorage.getItem('serverest/userToken')).toBe('Bearer abc')
  expect(localStorage.getItem('serverest/userNome')).toBe('Beltrano')
  expect(localStorage.getItem('serverest/userId')).toBe('x')
})

test('sem marcar administrador, vai para /loja', async () => {
  const chamadas = apiFalsa({
    'POST /usuarios': { status: 201, corpo: { message: 'Cadastro realizado com sucesso', _id: 'x' } },
    'POST /login': { status: 200, corpo: { authorization: 'Bearer abc' } },
  })
  abrirCadastro()
  preencher()
  fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

  expect(await screen.findByText('tela loja')).toBeTruthy()
  expect((chamadas[0].corpo as { administrador: string }).administrador).toBe('false')
})

test('e-mail já usado mostra a mensagem da API e não entra', async () => {
  const chamadas = apiFalsa({ 'POST /usuarios': { status: 400, corpo: { message: 'Este email já está sendo usado' } } })
  abrirCadastro()
  preencher()
  fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

  expect(await screen.findByText('Este email já está sendo usado')).toBeTruthy()
  expect(chamadas).toHaveLength(1)
  expect(screen.queryByText('tela loja')).toBeNull()
})

test('o link Entrar volta ao login', () => {
  abrirCadastro()
  expect(screen.getByRole('link', { name: 'Entrar' }).getAttribute('href')).toBe('/entrar')
})
