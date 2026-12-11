// Destino de quem não é administrador enquanto a loja não chega (lote 3).
export default function EmConstrucao({ titulo }: { titulo: string }) {
  return (
    <section className="conteudo">
      <h1>{titulo}</h1>
      <p>Esta tela ainda está em construção.</p>
    </section>
  )
}
