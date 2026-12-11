import CampoDeSenha from './CampoDeSenha'

export type ValoresDeUsuario = { nome?: string, email?: string, password?: string, administrador: boolean }

type Props = { onChange: (mudanca: Partial<ValoresDeUsuario>) => void }

// Os mesmos campos no cadastro público e no do administrador. Cada campo tem rótulo, e o name é o do campo na API.
export default function CamposDeUsuario({ onChange }: Props) {
  return (
    <>
      <div className="campo">
        <label htmlFor="nome">Nome</label>
        <input id="nome" name="nome" type="text" placeholder="Fulano da Silva" autoComplete="name"
          onChange={e => onChange({ nome: e.target.value })} />
      </div>
      <div className="campo">
        <label htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" placeholder="fulano@qa.com" autoComplete="username"
          onChange={e => onChange({ email: e.target.value })} />
      </div>
      <div className="campo">
        <label htmlFor="password">Senha</label>
        <CampoDeSenha id="password" autoComplete="new-password" onChange={password => onChange({ password })} />
      </div>
      <label className="caixa">
        <input id="administrador" name="administrador" type="checkbox"
          onChange={e => onChange({ administrador: e.target.checked })} />
        Administrador
      </label>
    </>
  )
}
