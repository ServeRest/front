import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { apiFalsa } from '../teste/apiFalsa'
import Cadastro from './Cadastro'

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

function abrirCadastro() {
  render(
    <MemoryRouter initialEntries={['/cadastrarusuarios']}>
      <Routes>
        <Route path="/cadastrarusuarios" element={<Cadastro esperaAntesDeEntrar={0} />} />
        <Route path="/home" element={<p>tela home</p>} />
        <Route path="/admin/home" element={<p>tela admin</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

function preencher() {
  fireEvent.change(screen.getByTestId('nome'), { target: { value: 'Beltrano' } })
  fireEvent.change(screen.getByTestId('email'), { target: { value: 'beltrano@qa.com.br' } })
  fireEvent.change(screen.getByTestId('password'), { target: { value: 'teste' } })
}

test('cadastra como administrador, mostra o sucesso, entra e vai para /admin/home', async () => {
  const chamadas = apiFalsa({
    'POST /usuarios': { status: 201, corpo: { message: 'Cadastro realizado com sucesso', _id: 'x' } },
    'POST /login': { status: 200, corpo: { authorization: 'Bearer abc' } },
  })
  abrirCadastro()
  preencher()
  fireEvent.click(screen.getByTestId('checkbox'))
  fireEvent.click(screen.getByTestId('cadastrar'))

  expect(await screen.findByText('Cadastro realizado com sucesso')).toBeTruthy()
  expect(await screen.findByText('tela admin')).toBeTruthy()
  expect(chamadas[0].corpo).toEqual({ nome: 'Beltrano', email: 'beltrano@qa.com.br', password: 'teste', administrador: 'true' })
  expect(localStorage.getItem('serverest/userToken')).toBe('Bearer abc')
  expect(localStorage.getItem('serverest/userNome')).toBe('Beltrano')
})

test('sem marcar administrador, vai para /home', async () => {
  const chamadas = apiFalsa({
    'POST /usuarios': { status: 201, corpo: { message: 'Cadastro realizado com sucesso', _id: 'x' } },
    'POST /login': { status: 200, corpo: { authorization: 'Bearer abc' } },
  })
  abrirCadastro()
  preencher()
  fireEvent.click(screen.getByTestId('cadastrar'))

  expect(await screen.findByText('tela home')).toBeTruthy()
  expect((chamadas[0].corpo as { administrador: string }).administrador).toBe('false')
})

test('e-mail já usado mostra a mensagem da API e não entra', async () => {
  const chamadas = apiFalsa({ 'POST /usuarios': { status: 400, corpo: { message: 'Este email já está sendo usado' } } })
  abrirCadastro()
  preencher()
  fireEvent.click(screen.getByTestId('cadastrar'))

  expect(await screen.findByText('Este email já está sendo usado')).toBeTruthy()
  expect(chamadas).toHaveLength(1)
  expect(screen.queryByText('tela home')).toBeNull()
})

test('o link Entrar volta ao login', () => {
  abrirCadastro()
  expect(screen.getByTestId('entrar').getAttribute('href')).toBe('/login')
})
