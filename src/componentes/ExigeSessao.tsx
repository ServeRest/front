import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { lerSessao } from '../sessao'

// Como o validateToken do antigo: confere só se há token salvo. Token vencido continua entrando, e a API é quem
// recusa a chamada; quem pratica aprende a tratar o 401.
export default function ExigeSessao({ children }: { children: ReactNode }) {
  return lerSessao().token ? children : <Navigate to="/login" replace />
}
