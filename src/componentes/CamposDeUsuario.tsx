import CampoDeSenha from './CampoDeSenha'

export type ValoresDeUsuario = { nome?: string, email?: string, password?: string, administrador: boolean }

type Props = { onChange: (mudanca: Partial<ValoresDeUsuario>) => void }

// Os mesmos campos no cadastro público e no do administrador, com os data-testid do antigo nos dois.
export default function CamposDeUsuario({ onChange }: Props) {
  return (
    <>
      <div className="campo">
        <label htmlFor="nome">Nome</label>
        <input id="nome" data-testid="nome" name="nome" type="text" placeholder="Digite seu nome"
          autoComplete="name" onChange={e => onChange({ nome: e.target.value })} />
      </div>
      <div className="campo">
        <label htmlFor="email">E-mail</label>
        <input id="email" data-testid="email" name="email" type="email" placeholder="Digite seu email"
          autoComplete="username" onChange={e => onChange({ email: e.target.value })} />
      </div>
      <div className="campo">
        <label htmlFor="password">Senha</label>
        <CampoDeSenha id="password" testid="password" autoComplete="new-password"
          onChange={password => onChange({ password })} />
      </div>
      <label className="caixa">
        <input id="administrador" data-testid="checkbox" name="administrador" type="checkbox"
          onChange={e => onChange({ administrador: e.target.checked })} />
        Cadastrar como administrador?
      </label>
    </>
  )
}
