import { useState } from 'react'
import { api, type Usuario } from '../../api/cliente'
import { mensagensDoErro } from '../../api/mensagens'
import Alertas from '../../componentes/Alertas'
import ConfirmarExclusao from '../../componentes/ConfirmarExclusao'
import PaginaAdmin from '../../componentes/PaginaAdmin'
import Tabela from '../../componentes/Tabela'
import { useLista } from '../../componentes/useLista'
import { lerSessao } from '../../sessao'

const buscar = () => api.listarUsuarios()

export default function ListaDeUsuarios() {
  const { estado, recarregar } = useLista<Usuario>(buscar)
  const [erros, setErros] = useState<string[]>([])
  const [tentativa, setTentativa] = useState(0)
  const [aExcluir, setAExcluir] = useState<Usuario | null>(null)

  // O próprio usuário é barrado antes de perguntar, como no antigo, que mostrava a mensagem no clique.
  function pedirConfirmacao(usuario: Usuario) {
    if (usuario.email === lerSessao().email) {
      setTentativa(tentativa + 1)
      setErros(['Não é possível excluir o próprio usuário!'])
      return
    }
    setAExcluir(usuario)
  }

  async function excluir(usuario: Usuario) {
    setTentativa(tentativa + 1)
    try {
      await api.excluirUsuario(usuario._id)
      setErros([])
      recarregar()
    } catch (erro) {
      setErros(mensagensDoErro(erro))
    }
  }

  return (
    <PaginaAdmin titulo="Lista dos usuários">
      <Alertas key={tentativa} tipo="erro" mensagens={erros} />
      <Tabela
        estado={estado}
        legenda="Usuários cadastrados"
        vazia="Nenhum usuário cadastrado."
        colunas={['Nome', 'Email', 'Senha', 'Administrador', 'Ações']}
        linha={u => ({
          chave: u._id,
          testid: `usuario-${u._id}`,
          celulas: [u.nome, u.email, u.password, u.administrador],
          acoes: <>
            <button type="button" className="secundario">Editar</button>
            <button type="button" className="perigo" onClick={() => pedirConfirmacao(u)}>Excluir</button>
          </>,
        })}
      />
      {aExcluir && (
        <ConfirmarExclusao nome={aExcluir.nome} onCancelar={() => setAExcluir(null)}
          onConfirmar={() => { excluir(aExcluir); setAExcluir(null) }} />
      )}
    </PaginaAdmin>
  )
}
