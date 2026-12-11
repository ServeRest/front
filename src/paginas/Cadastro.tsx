import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../api/cliente'
import { mensagensDoErro } from '../api/mensagens'
import Alertas from '../componentes/Alertas'
import { salvarSessao } from '../sessao'

// O antigo mostrava "Cadastro realizado com sucesso" por 3 s antes de entrar; as suítes conferem esse texto.
const ESPERA_ANTES_DE_ENTRAR_MS = 3000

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
    <section className="formulario">
      <h1>Cadastro</h1>
      {sucesso && <Alertas tipo="sucesso" mensagens={[sucesso]} />}
      <Alertas key={envio} tipo="erro" mensagens={erros} />
      <form onSubmit={cadastrar}>
        <label htmlFor="nome">Nome</label>
        <input id="nome" data-testid="nome" name="nome" type="text" placeholder="Digite seu nome"
          autoComplete="name" onChange={e => setNome(e.target.value)} />
        <label htmlFor="email">E-mail</label>
        <input id="email" data-testid="email" name="email" type="email" placeholder="Digite seu email"
          autoComplete="username" onChange={e => setEmail(e.target.value)} />
        <label htmlFor="password">Senha</label>
        <input id="password" data-testid="password" name="password" type="password" placeholder="Digite sua senha"
          autoComplete="new-password" onChange={e => setPassword(e.target.value)} />
        <label className="caixa">
          <input id="administrador" data-testid="checkbox" name="administrador" type="checkbox"
            onChange={e => setAdministrador(e.target.checked)} />
          Cadastrar como administrador?
        </label>
        <button data-testid="cadastrar" type="submit" disabled={enviando}>Cadastrar</button>
      </form>
      <p>Já é cadastrado? <Link data-testid="entrar" to="/login">Entrar</Link></p>
    </section>
  )
}
