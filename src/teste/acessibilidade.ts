import axe from 'axe-core'

// No jsdom o axe não calcula contraste de cor; essa regra fica para o Lighthouse e o axe no navegador.
export async function violacoesDeAcessibilidade(elemento: Element): Promise<string[]> {
  const { violations } = await axe.run(elemento, { rules: { 'color-contrast': { enabled: false } } })
  return violations.map(v => `${v.id}: ${v.help} (${v.nodes.map(n => n.target.join(' ')).join(', ')})`)
}
