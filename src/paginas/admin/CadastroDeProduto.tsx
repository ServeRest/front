import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { api, type NovoProduto } from '../../api/cliente'
import { mensagensDoErro } from '../../api/mensagens'
import Alertas from '../../componentes/Alertas'
import PaginaAdmin from '../../componentes/PaginaAdmin'
import { lerSessao } from '../../sessao'

// Os data-testid são os do antigo, inclusive cadastarProdutos com a grafia errada e quantity em inglês.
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
      navegar('/admin/listarprodutos')
    } catch (erro) {
      setErros(mensagensDoErro(erro))
      setEnviando(false)
    }
  }

  return (
    <PaginaAdmin titulo="Cadastro de Produtos">
      <div className="cartao cartao-form">
        <Alertas key={envio} tipo="erro" mensagens={erros} />
        <form onSubmit={cadastrar}>
          <div className="campo">
            <label htmlFor="nome">Nome</label>
            <input id="nome" data-testid="nome" name="nome" type="text" placeholder="Digite o nome do produto"
              onChange={e => mudar({ nome: e.target.value })} />
          </div>
          <div className="campo">
            <label htmlFor="price">Preço</label>
            <input id="price" data-testid="preco" name="price" type="number" placeholder="Digite o valor do produto"
              onChange={e => mudar({ preco: e.target.value })} />
          </div>
          <div className="campo">
            <label htmlFor="description">Descrição</label>
            <textarea id="description" data-testid="descricao" name="description" rows={3}
              placeholder="Digite a descrição do produto" onChange={e => mudar({ descricao: e.target.value })} />
          </div>
          <div className="campo">
            <label htmlFor="quantity">Quantidade</label>
            <input id="quantity" data-testid="quantity" name="quantity" type="number"
              placeholder="Digite aquantidade do produto" onChange={e => mudar({ quantidade: e.target.value })} />
          </div>
          <div className="campo">
            <label htmlFor="imagem">Imagem</label>
            {/* Como no antigo, vai à API só o nome do arquivo escolhido, não o arquivo. */}
            <input id="imagem" data-testid="imagem" name="imagem" type="file" accept="image/*"
              onChange={e => mudar({ imagem: e.target.value })} />
          </div>
          <button className="primario" data-testid="cadastarProdutos" type="submit" disabled={enviando}>Cadastrar</button>
        </form>
      </div>
    </PaginaAdmin>
  )
}
