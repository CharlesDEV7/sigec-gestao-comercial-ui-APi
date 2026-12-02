// Utilitários de formatação compartilhados.
// Centraliza a formatação de moeda para evitar inconsistências como
// "R$1234.56" (sem separador de milhar, sem vírgula decimal) que apareciam
// quando cada tela fazia `R$${valor.toFixed(2)}` manualmente.

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export const formatCurrency = (value: number): string => {
  if (!Number.isFinite(value)) return 'R$ 0,00';
  return currencyFormatter.format(value);
};

export const formatDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('pt-BR');
};

export const formatDateTime = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('pt-BR');
};

// Divisão segura para evitar NaN%/Infinity% quando o denominador é 0
// (ex.: margem de lucro sem nenhuma receita registrada ainda).
export const safePercentage = (numerator: number, denominator: number): number => {
  if (!denominator) return 0;
  return (numerator / denominator) * 100;
};
