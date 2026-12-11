// Preço como a API guarda (inteiro), com separador de milhar: R$ 5.240.
export const emReais = (valor: number) => `R$ ${valor.toLocaleString('pt-BR')}`
