import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { apiFalsa } from '../teste/apiFalsa'
import Login from './Login'

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

function abrirLogin() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<p>tela home</p>} />
        <Route path="/admin/home" element={<p>tela admin</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

function preencher(email: string, senha: string) {
  fireEvent.change(screen.getByTestId('email'), { target: { value: email } })
  fireEvent.change(screen.getByTestId('senha'), { target: { value: senha } })
}

const usuario = (administrador: 'true' | 'false') => ({
  status: 200,
  corpo: { quantidade: 1, usuarios: [{ _id: 'a', nome: 'Fulano da Silva', email: 'fulano@qa.com', password: 'teste', administrador }] },
})

test('o administrador entra, a sessão fica nas chaves do front antigo e ele vai para /admin/home', async () => {
  const chamadas = apiFalsa({ 'POST /login': { status: 200, corpo: { authorization: 'Bearer abc' } }, 'GET /usuarios': usuario('true') })
  abrirLogin()
  preencher('fulano@qa.com', 'teste')
  fireEvent.click(screen.getByTestId('entrar'))

  expect(await screen.findByText('tela admin')).toBeTruthy()
  expect(localStorage.getItem('serverest/userEmail')).toBe('fulano@qa.com')
  expect(localStorage.getItem('serverest/userToken')).toBe('Bearer abc')
  expect(localStorage.getItem('serverest/userNome')).toBe('Fulano da Silva')
  expect(chamadas.map(c => c.rota)).toEqual(['POST /login', 'GET /usuarios'])
})

test('quem não é administrador vai para /home', async () => {
  apiFalsa({ 'POST /login': { status: 200, corpo: { authorization: 'Bearer abc' } }, 'GET /usuarios': usuario('false') })
  abrirLogin()
  preencher('cliente@qa.com', 'teste')
  fireEvent.click(screen.getByTestId('entrar'))

  expect(await screen.findByText('tela home')).toBeTruthy()
  expect(localStorage.getItem('serverest/userNome')).toBeNull()
})

test('campos não tocados não vão no corpo, e cada mensagem da API aparece com a primeira letra maiúscula', async () => {
  const chamadas = apiFalsa({
    'POST /login': { status: 400, corpo: { email: 'email é obrigatório', password: 'password é obrigatório' } },
  })
  abrirLogin()
  fireEvent.click(screen.getByTestId('entrar'))

  expect(await screen.findByText('Email é obrigatório')).toBeTruthy()
  expect(screen.getByText('Password é obrigatório')).toBeTruthy()
  expect(chamadas[0].corpo).toEqual({})
})

test('a mensagem de senha errada pode ser fechada', async () => {
  apiFalsa({ 'POST /login': { status: 401, corpo: { message: 'Email e/ou senha inválidos' } } })
  abrirLogin()
  preencher('fulano@qa.com', 'errada')
  fireEvent.click(screen.getByTestId('entrar'))

  expect(await screen.findByText('Email e/ou senha inválidos')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Fechar' }))
  expect(screen.queryByText('Email e/ou senha inválidos')).toBeNull()
})

test('sem resposta da API, a tela diz isso e libera o botão para tentar de novo', async () => {
  apiFalsa({ 'POST /login': new TypeError('Failed to fetch') })
  abrirLogin()
  preencher('fulano@qa.com', 'teste')
  fireEvent.click(screen.getByTestId('entrar'))

  expect(await screen.findByText('Não foi possível falar com a API. Tente de novo.')).toBeTruthy()
  expect((screen.getByTestId('entrar') as HTMLButtonElement).disabled).toBe(false)
})

test('o link Cadastre-se leva ao cadastro', () => {
  abrirLogin()
  expect(screen.getByTestId('cadastrar').getAttribute('href')).toBe('/cadastrarusuarios')
})

test('Mostrar senha troca só o tipo do campo, que mantém o data-testid do front antigo', () => {
  abrirLogin()
  const senha = screen.getByTestId('senha') as HTMLInputElement
  expect(senha.type).toBe('password')
  fireEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }))
  expect((screen.getByTestId('senha') as HTMLInputElement).type).toBe('text')
  fireEvent.click(screen.getByRole('button', { name: 'Ocultar senha' }))
  expect((screen.getByTestId('senha') as HTMLInputElement).type).toBe('password')
})
