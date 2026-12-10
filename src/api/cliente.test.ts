import { afterEach, expect, test, vi } from 'vitest'
import { criarClienteDaApi, ErroDaApi } from './cliente'

afterEach(() => vi.unstubAllGlobals())

test('um erro sem JSON vira ErroDaApi com o status', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>502</html>', { status: 502 })))
  const erro = await criarClienteDaApi('http://api').login('a@b.c', 'x').catch(e => e)
  expect(erro).toBeInstanceOf(ErroDaApi)
  expect(erro.status).toBe(502)
})
