import { useState } from 'react'

type Props = { mensagens: string[], tipo: 'erro' | 'sucesso' }

// Uma caixa por mensagem, cada uma com o seu Fechar. A lista é recriada (key) a cada envio do formulário.
export default function Alertas({ mensagens, tipo }: Props) {
  const [fechadas, setFechadas] = useState<number[]>([])
  const abertas = mensagens.map((mensagem, i) => ({ mensagem, i })).filter(({ i }) => !fechadas.includes(i))
  if (!abertas.length) return null
  return (
    <div className="alertas" role={tipo === 'erro' ? 'alert' : 'status'}>
      {abertas.map(({ mensagem, i }) => (
        <div key={i} className={`alerta alerta-${tipo}`}>
          <span>{mensagem}</span>
          <button type="button" className="fechar" aria-label="Fechar" onClick={() => setFechadas([...fechadas, i])}>×</button>
        </div>
      ))}
    </div>
  )
}
