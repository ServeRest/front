import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../api/cliente'
import { mensagensDoErro } from '../api/mensagens'
import Alertas from '../componentes/Alertas'
import CampoDeSenha from '../componentes/CampoDeSenha'
import TelaDeConta from '../componentes/TelaDeConta'
import { salvarSessao } from '../sessao'

// O antigo mostrava "Cadastro realizado com sucesso" por 3 s antes de entrar; as suítes conferem esse texto.
const ESPERA_ANTES_DE_ENTRAR_MS = 3000

const EXEMPLO = [
  "cy.visit('/cadastrarusuarios')",
  "cy.get('[data-testid=\"nome\"]').type('Beltrano')",
  "cy.get('[data-testid=\"email\"]').type(`beltrano.${Date.now()}@qa.com`)",
  "cy.get('[data-testid=\"password\"]').type('teste')",
  "cy.get('[data-testid=\"cadastrar\"]').click()",
]

export default function Cadastro({ esperaAntesDeEntrar = ESPERA_ANTES_DE_ENTRAR_MS }) {
  const navegar = useNavigate()
  const [nome, setNome] = useState<string>()
  const [email, setEmail] = useState<string>()
  const [password, setPassword] = useState<string>()
  const [administrador, setAdministrador] = useState(false)
  const [erros, setErros] = useState<string[]>([])
  const [sucesso, setSucesso] = useState<string>()
  const [destino, setDestino] = useState<string>()
  const [envio, setEnvio] = useState(0)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    if (!destino) return
    const espera = setTimeout(() => navegar(destino), esperaAntesDeEntrar)
    return () => clearTimeout(espera)
  }, [destino, esperaAntesDeEntrar, navegar])

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault()
    setEnviando(true)
    setEnvio(envio + 1)
    try {
      const mensagem = await api.cadastrarUsuario({ nome, email, password, administrador })
      setErros([])
      setSucesso(mensagem)
      const token = await api.login(email, password)
      salvarSessao({ email: email!, token, nome: administrador ? nome : undefined })
      setDestino(administrador ? '/admin/home' : '/home')
    } catch (erro) {
      setErros(mensagensDoErro(erro))
      setEnviando(false)
    }
  }

  return (
    <TelaDeConta titulo="Cadastro" subtitulo="Crie uma conta de teste. Use um e-mail só seu: a API é compartilhada." exemplo={EXEMPLO}>
      {sucesso && <Alertas tipo="sucesso" mensagens={[sucesso]} />}
      <Alertas key={envio} tipo="erro" mensagens={erros} />
      <form onSubmit={cadastrar}>
        <div className="campo">
          <label htmlFor="nome">Nome</label>
          <input id="nome" data-testid="nome" name="nome" type="text" placeholder="Digite seu nome"
            autoComplete="name" onChange={e => setNome(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="email">E-mail</label>
          <input id="email" data-testid="email" name="email" type="email" placeholder="Digite seu email"
            autoComplete="username" onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="password">Senha</label>
          <CampoDeSenha id="password" testid="password" autoComplete="new-password" onChange={setPassword} />
        </div>
        <label className="caixa">
          <input id="administrador" data-testid="checkbox" name="administrador" type="checkbox"
            onChange={e => setAdministrador(e.target.checked)} />
          Cadastrar como administrador?
        </label>
        <button className="primario" data-testid="cadastrar" type="submit" disabled={enviando}>Cadastrar</button>
      </form>
      <p className="trocar">Já é cadastrado? <Link data-testid="entrar" to="/login">Entrar</Link></p>
    </TelaDeConta>
  )
}
