import { useState } from 'react'

type Props = { id: string, testid: string, autoComplete: string, onChange: (valor: string) => void }

// O botão troca só o type do input: id, name, data-testid e placeholder continuam os do front antigo.
export default function CampoDeSenha({ id, testid, autoComplete, onChange }: Props) {
  const [visivel, setVisivel] = useState(false)
  return (
    <div className="senha">
      <input id={id} data-testid={testid} name="password" type={visivel ? 'text' : 'password'}
        placeholder="Digite sua senha" autoComplete={autoComplete} onChange={e => onChange(e.target.value)} />
      <button type="button" onClick={() => setVisivel(!visivel)}>
        {visivel ? 'Ocultar senha' : 'Mostrar senha'}
      </button>
    </div>
  )
}
