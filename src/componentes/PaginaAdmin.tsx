import type { ReactNode } from 'react'
import MenuAdmin from './MenuAdmin'

export default function PaginaAdmin({ titulo, children }: { titulo: ReactNode, children?: ReactNode }) {
  return (
    <>
      <MenuAdmin />
      <section className="pagina-admin">
        <h1>{titulo}</h1>
        {children}
      </section>
    </>
  )
}
