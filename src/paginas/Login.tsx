import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../api/cliente'
import { mensagensDoErro } from '../api/mensagens'
import Alertas from '../componentes/Alertas'
import CampoDeSenha from '../componentes/CampoDeSenha'
import TelaDeConta from '../componentes/TelaDeConta'
import { salvarSessao } from '../sessao'

// Sem required: campo em branco vai à API, e a tela mostra a mensagem dela. Campo não tocado fica fora do JSON.
const EXEMPLO = [
  "await page.goto('/entrar')",
  "await page.getByLabel('E-mail').fill(email)",
  "await page.getByLabel('Senha').fill(senha)",
  "await page.getByRole('button', { name: 'Entrar' }).click()",
]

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
      salvarSessao({ email: email!, token, id: usuario?._id, nome: admin ? usuario.nome : undefined })
      navegar(admin ? '/admin' : '/loja')
    } catch (erro) {
      setErros(mensagensDoErro(erro))
      setEnvio(envio + 1)
      setEnviando(false)
    }
  }

  return (
    <TelaDeConta titulo="Entrar" subtitulo="Use a sua conta de teste." exemplo={EXEMPLO}>
      <Alertas key={envio} tipo="erro" mensagens={erros} />
      <form onSubmit={entrar}>
        <div className="campo">
          <label htmlFor="email">E-mail</label>
          <input id="email" name="email" type="email" placeholder="fulano@qa.com" autoComplete="username"
            onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="password">Senha</label>
          <CampoDeSenha id="password" autoComplete="current-password" onChange={setPassword} />
        </div>
        <button className="primario" type="submit" disabled={enviando}>Entrar</button>
      </form>
      <p className="trocar">Ainda não tem conta? <Link to="/cadastro">Criar conta</Link></p>
    </TelaDeConta>
  )
}
