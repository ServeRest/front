import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { api, type NovoProduto } from '../../api/cliente'
import { mensagensDoErro } from '../../api/mensagens'
import Alertas from '../../componentes/Alertas'
import PaginaAdmin from '../../componentes/PaginaAdmin'
import { lerSessao } from '../../sessao'

// Cada campo tem rótulo, e o name é o do campo na API.
export default function CadastroDeProduto() {
  const navegar = useNavigate()
  const [valores, setValores] = useState<NovoProduto>({})
  const [erros, setErros] = useState<string[]>([])
  const [envio, setEnvio] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const mudar = (mudanca: NovoProduto) => setValores({ ...valores, ...mudanca })

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault()
    setEnviando(true)
    setEnvio(envio + 1)
    try {
      await api.cadastrarProduto(lerSessao().token ?? '', valores)
      navegar('/admin/produtos')
    } catch (erro) {
      setErros(mensagensDoErro(erro))
      setEnviando(false)
    }
  }

  return (
    <PaginaAdmin titulo="Novo produto">
      <div className="cartao cartao-form">
        <Alertas key={envio} tipo="erro" mensagens={erros} />
        <form onSubmit={cadastrar}>
          <div className="campo">
            <label htmlFor="nome">Nome</label>
            <input id="nome" name="nome" type="text" placeholder="Mouse sem fio"
              onChange={e => mudar({ nome: e.target.value })} />
          </div>
          <div className="campo">
            <label htmlFor="preco">Preço</label>
            <input id="preco" name="preco" type="number" placeholder="100"
              onChange={e => mudar({ preco: e.target.value })} />
          </div>
          <div className="campo">
            <label htmlFor="descricao">Descrição</label>
            <textarea id="descricao" name="descricao" rows={3} placeholder="Mouse óptico sem fio, 1600 dpi" onChange={e => mudar({ descricao: e.target.value })} />
          </div>
          <div className="campo">
            <label htmlFor="quantidade">Quantidade</label>
            <input id="quantidade" name="quantidade" type="number" placeholder="5" onChange={e => mudar({ quantidade: e.target.value })} />
          </div>
          <div className="campo">
            <label htmlFor="imagem">Imagem</label>
            {/* A API guarda só um texto: vai o nome do arquivo escolhido, não o arquivo. */}
            <input id="imagem" name="imagem" type="file" accept="image/*"
              onChange={e => mudar({ imagem: e.target.files?.[0]?.name })} />
          </div>
          <button className="primario" type="submit" disabled={enviando}>Cadastrar</button>
        </form>
      </div>
    </PaginaAdmin>
  )
}
