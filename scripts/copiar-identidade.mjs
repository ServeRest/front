// Copia do repositório da API os tokens de cor e espaço, as fontes e o logo do serverest.dev, num commit fixo.
// O front não carrega nada do serverest.dev em tempo de execução: a cópia fica no repositório e entra no build.
// Uso: node scripts/copiar-identidade.mjs <clone do ServeRest> [ref, padrão origin/trunk]
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const [repo, ref = 'origin/trunk'] = process.argv.slice(2)
if (!repo) throw new Error('Informe o caminho do clone do ServeRest')
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { maxBuffer: 1 << 26 })
const commit = git('rev-parse', '--short', ref).toString().trim()
const lerTexto = caminho => git('show', `${ref}:${caminho}`).toString()
const copiar = (origem, destino) => writeFileSync(destino, git('show', `${ref}:${origem}`))

const base = lerTexto('src/lab/public/base.css')
const bloco = seletor => {
  const inicio = base.indexOf(`${seletor} {`)
  if (inicio < 0) throw new Error(`Bloco ${seletor} não encontrado em base.css`)
  return base.slice(inicio, base.indexOf('\n}', inicio) + 2)
}
const claro = bloco(':root')
const escuro = bloco(':root[data-theme="dark"]')
// O escuro vale quando o sistema pede, salvo se a página fixar o claro.
const escuroPeloSistema = escuro
  .replace(':root[data-theme="dark"] {', '@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="light"]) {')
  .replace(/\n}$/, '\n  }\n}')

mkdirSync('src/estilo', { recursive: true })
writeFileSync('src/estilo/tokens.css', [
  `/* Gerado por scripts/copiar-identidade.mjs a partir de ServeRest/ServeRest@${commit}, src/lab/public/base.css. */`,
  '/* Não editar à mão: rodar o roteiro de novo. */',
  claro, escuro, escuroPeloSistema, '',
].join('\n\n'))

mkdirSync('public/fontes', { recursive: true })
for (const arquivo of [
  'open-sans-latin-wght-normal.woff2', 'open-sans-OFL.txt',
  'titillium-web-latin-600-normal.woff2', 'titillium-web-OFL.txt',
]) copiar(`src/lab/public/fonts/${arquivo}`, `public/fontes/${arquivo}`)
copiar('src/lab/public/img/serverest-logo.png', 'public/serverest-logo.png')
console.log(`Identidade copiada de ServeRest@${commit}`)
