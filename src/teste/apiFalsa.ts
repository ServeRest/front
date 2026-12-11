import { vi } from 'vitest'

type Resposta = { status: number, corpo: unknown } | Error

// Troca o fetch global por respostas fixas por "MÉTODO /caminho" e guarda as chamadas para conferir o corpo.
export function apiFalsa(respostas: Record<string, Resposta>) {
  const chamadas: { rota: string, corpo: unknown }[] = []
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const rota = `${init?.method ?? 'GET'} ${new URL(url).pathname}`
    chamadas.push({ rota, corpo: init?.body ? JSON.parse(String(init.body)) : undefined })
    const resposta = respostas[rota]
    if (!resposta) throw new Error(`Rota sem resposta falsa: ${rota}`)
    if (resposta instanceof Error) throw resposta
    return new Response(JSON.stringify(resposta.corpo), { status: resposta.status })
  }))
  return chamadas
}
