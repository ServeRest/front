import { vi } from 'vitest'

type Resposta = { status: number, corpo: unknown } | Error

// Troca o fetch global por respostas fixas por "MÉTODO /caminho" e guarda as chamadas para conferir corpo e
// headers. Uma lista de respostas é usada em ordem, e a última se repete (lista antes e depois de excluir).
export function apiFalsa(respostas: Record<string, Resposta | Resposta[]>) {
  const chamadas: { rota: string, url: string, corpo: unknown, headers: Record<string, string> }[] = []
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const rota = `${init?.method ?? 'GET'} ${new URL(url).pathname}`
    chamadas.push({
      rota,
      url,
      corpo: init?.body ? JSON.parse(String(init.body)) : undefined,
      headers: (init?.headers ?? {}) as Record<string, string>,
    })
    const previstas = respostas[rota]
    const resposta = Array.isArray(previstas) ? (previstas.length > 1 ? previstas.shift() : previstas[0]) : previstas
    if (!resposta) throw new Error(`Rota sem resposta falsa: ${rota}`)
    if (resposta instanceof Error) throw resposta
    return new Response(JSON.stringify(resposta.corpo), { status: resposta.status })
  }))
  return chamadas
}
