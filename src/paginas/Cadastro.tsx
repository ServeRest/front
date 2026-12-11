import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../api/cliente'
import { mensagensDoErro } from '../api/mensagens'
import Alertas from '../componentes/Alertas'
import CamposDeUsuario, { type ValoresDeUsuario } from '../componentes/CamposDeUsuario'
import TelaDeConta from '../componentes/TelaDeConta'
import { salvarSessao } from '../sessao'

const EXEMPLO = [
  "await page.goto('/cadastro')",
  "await page.getByLabel('Nome').fill('Beltrano')",
  "await page.getByLabel('E-mail').fill(`beltrano.${Date.now()}@qa.com`)",
  "await page.getByLabel('Senha').fill('teste')",
  "await page.getByRole('button', { name: 'Criar conta' }).click()",
]

// Com sucesso, entra na hora: a tela seguinte já é a prova de que o cadastro e o login funcionaram.
export default function Cadastro() {
  const navegar = useNavigate()
  const [valores, setValores] = useState<ValoresDeUsuario>({ administrador: false })
  const { email, password, administrador, nome } = valores
  const [erros, setErros] = useState<string[]>([])
  const [envio, setEnvio] = useState(0)
  const [enviando, setEnviando] = useState(false)

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault()
    setEnviando(true)
    setEnvio(envio + 1)
    try {
      const id = await api.cadastrarUsuario(valores)
      const token = await api.login(email, password)
      salvarSessao({ email: email!, token, id, nome: administrador ? nome : undefined })
      navegar(administrador ? '/admin' : '/loja')
    } catch (erro) {
      setErros(mensagensDoErro(erro))
      setEnviando(false)
    }
  }

  return (
    <TelaDeConta titulo="Criar conta" subtitulo="Crie uma conta de teste. Use um e-mail só seu: a API é compartilhada." exemplo={EXEMPLO}>
      <Alertas key={envio} tipo="erro" mensagens={erros} />
      <form onSubmit={cadastrar}>
        <CamposDeUsuario onChange={mudanca => setValores({ ...valores, ...mudanca })} />
        <button className="primario" type="submit" disabled={enviando}>Criar conta</button>
      </form>
      <p className="trocar">Já tem conta? <Link to="/entrar">Entrar</Link></p>
    </TelaDeConta>
  )
}
