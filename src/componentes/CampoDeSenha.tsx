import { useState } from 'react'

type Props = { id: string, autoComplete: string, onChange: (valor: string) => void }

export default function CampoDeSenha({ id, autoComplete, onChange }: Props) {
  const [visivel, setVisivel] = useState(false)
  return (
    <div className="senha">
      <input id={id} name="password" type={visivel ? 'text' : 'password'} autoComplete={autoComplete}
        onChange={e => onChange(e.target.value)} />
      <button type="button" onClick={() => setVisivel(!visivel)}>
        {visivel ? 'Ocultar senha' : 'Mostrar senha'}
      </button>
    </div>
  )
}
