import type { ReactNode } from 'react'
import MenuLoja from './MenuLoja'

export default function PaginaLoja({ titulo, children }: { titulo: ReactNode, children?: ReactNode }) {
  return (
    <>
      <MenuLoja />
      <section className="pagina-admin">
        <h1>{titulo}</h1>
        {children}
      </section>
    </>
  )
}
