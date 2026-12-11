import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../../api/cliente'
import { mensagensDoErro } from '../../api/mensagens'
import Alertas from '../../componentes/Alertas'
import CamposDeUsuario, { type ValoresDeUsuario } from '../../componentes/CamposDeUsuario'
import PaginaAdmin from '../../componentes/PaginaAdmin'

export default function CadastroDeUsuario() {
  const navegar = useNavigate()
  const [valores, setValores] = useState<ValoresDeUsuario>({ administrador: false })
  const [erros, setErros] = useState<string[]>([])
  const [envio, setEnvio] = useState(0)
  const [enviando, setEnviando] = useState(false)

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault()
    setEnviando(true)
    setEnvio(envio + 1)
    try {
      await api.cadastrarUsuario(valores)
      navegar('/admin/listarusuarios')
    } catch (erro) {
      setErros(mensagensDoErro(erro))
      setEnviando(false)
    }
  }

  return (
    <PaginaAdmin titulo="Cadastro de usuários">
      <div className="cartao cartao-form">
        <Alertas key={envio} tipo="erro" mensagens={erros} />
        <form onSubmit={cadastrar}>
          <CamposDeUsuario onChange={mudanca => setValores({ ...valores, ...mudanca })} />
          <button className="primario" data-testid="cadastrarUsuario" type="submit" disabled={enviando}>Cadastrar</button>
        </form>
      </div>
    </PaginaAdmin>
  )
}
