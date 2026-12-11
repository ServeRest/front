import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../api/cliente'
import { mensagensDoErro } from '../api/mensagens'
import Alertas from '../componentes/Alertas'
import { salvarSessao } from '../sessao'

// Sem required e sem noValidate, como no antigo: campo em branco vai à API (as suítes conferem a mensagem dela)
// e o navegador barra só o e-mail com formato inválido.
export default function Login() {
  const navegar = useNavigate()
  const [email, setEmail] = useState<string>()
  const [password, setPassword] = useState<string>()
  const [erros, setErros] = useState<string[]>([])
  const [envio, setEnvio] = useState(0)
  const [enviando, setEnviando] = useState(false)

  async function entrar(evento: FormEvent) {
    evento.preventDefault()
    setEnviando(true)
    try {
      const token = await api.login(email, password)
      const usuario = await api.buscarUsuarioPorEmail(email!)
      const admin = usuario?.administrador === 'true'
      salvarSessao({ email: email!, token, nome: admin ? usuario.nome : undefined })
      navegar(admin ? '/admin/home' : '/home')
    } catch (erro) {
      setErros(mensagensDoErro(erro))
      setEnvio(envio + 1)
      setEnviando(false)
    }
  }

  return (
    <section className="formulario">
      <h1>Login</h1>
      <Alertas key={envio} tipo="erro" mensagens={erros} />
      <form onSubmit={entrar}>
        <label htmlFor="email">E-mail</label>
        <input id="email" data-testid="email" name="email" type="email" placeholder="Digite seu email"
          autoComplete="username" onChange={e => setEmail(e.target.value)} />
        <label htmlFor="password">Senha</label>
        <input id="password" data-testid="senha" name="password" type="password" placeholder="Digite sua senha"
          autoComplete="current-password" onChange={e => setPassword(e.target.value)} />
        <button data-testid="entrar" type="submit" disabled={enviando}>Entrar</button>
      </form>
      <p>Não é cadastrado? <Link data-testid="cadastrar" to="/cadastrarusuarios">Cadastre-se</Link></p>
    </section>
  )
}
