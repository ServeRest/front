import { useState } from 'react'
import { api, type Produto } from '../../api/cliente'
import { mensagensDoErro } from '../../api/mensagens'
import Alertas from '../../componentes/Alertas'
import ConfirmarExclusao from '../../componentes/ConfirmarExclusao'
import PaginaAdmin from '../../componentes/PaginaAdmin'
import Tabela from '../../componentes/Tabela'
import { useLista } from '../../componentes/useLista'
import { lerSessao } from '../../sessao'

const buscar = () => api.listarProdutos()

export default function ListaDeProdutos() {
  const { estado, recarregar } = useLista<Produto>(buscar)
  const [erros, setErros] = useState<string[]>([])
  const [tentativa, setTentativa] = useState(0)
  const [aExcluir, setAExcluir] = useState<Produto | null>(null)

  const pedirConfirmacao = (produto: Produto) => setAExcluir(produto)

  async function excluir(produto: Produto) {
    setTentativa(tentativa + 1)
    try {
      await api.excluirProduto(lerSessao().token ?? '', produto._id)
      setErros([])
      recarregar()
    } catch (erro) {
      setErros(mensagensDoErro(erro))
    }
  }

  return (
    <PaginaAdmin titulo="Lista dos Produtos">
      <Alertas key={tentativa} tipo="erro" mensagens={erros} />
      <Tabela
        estado={estado}
        legenda="Produtos cadastrados"
        vazia="Nenhum produto cadastrado."
        colunas={['Nome', 'Preço', 'Descrição', 'Quantidade', 'Imagem', 'Ações']}
        linha={p => ({
          chave: p._id,
          testid: `produto-${p._id}`,
          celulas: [p.nome, String(p.preco), p.descricao, String(p.quantidade), p.imagem ?? ''],
          acoes: <>
            <button type="button" className="secundario">Editar</button>
            <button type="button" className="perigo" onClick={() => pedirConfirmacao(p)}>Excluir</button>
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
