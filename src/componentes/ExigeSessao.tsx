import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { lerSessao } from '../sessao'

// Confere só se há token salvo. Token vencido entra, e a API é quem recusa a chamada: quem pratica aprende a
// tratar o 401 em vez de nunca vê-lo.
export default function ExigeSessao({ children }: { children: ReactNode }) {
  return lerSessao().token ? children : <Navigate to="/entrar" replace />
}
