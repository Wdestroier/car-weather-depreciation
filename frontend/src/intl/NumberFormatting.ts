export function formatNumber(n: number, digits = 2) {
  return n.toLocaleString('pt-BR', { maximumFractionDigits: digits })
}
