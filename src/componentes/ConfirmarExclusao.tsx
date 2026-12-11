import { useEffect, useRef } from 'react'

type Props = { nome: string, onConfirmar: () => void, onCancelar: () => void }

// Confirmação na própria página, não o window.confirm: o Playwright recusa o confirm nativo por padrão e o
// Cypress o aceita sozinho, então o mesmo teste se comportaria diferente nas duas ferramentas. Aqui é um clique
// a mais, igual nas duas, e quem pratica aprende a testar uma confirmação.
export default function ConfirmarExclusao({ nome, onConfirmar, onCancelar }: Props) {
  const janela = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialogo = janela.current
    if (!dialogo || dialogo.open) return
    // O jsdom não tem showModal; lá basta marcar como aberta.
    if (typeof dialogo.showModal === 'function') dialogo.showModal()
    else dialogo.setAttribute('open', '')
  }, [])

  return (
    <dialog ref={janela} className="confirmacao" data-testid="confirmacao" aria-labelledby="confirmacao-titulo"
      onCancel={e => { e.preventDefault(); onCancelar() }}>
      <h2 id="confirmacao-titulo">Excluir {nome}?</h2>
      <p>Esta ação não pode ser desfeita.</p>
      <div className="acoes-confirmacao">
        <button type="button" className="secundario" data-testid="cancelar" onClick={onCancelar} autoFocus>Cancelar</button>
        <button type="button" className="perigo-cheio" data-testid="confirmar" onClick={onConfirmar}>Excluir</button>
      </div>
    </dialog>
  )
}
