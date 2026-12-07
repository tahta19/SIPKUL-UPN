export function formatRupiah(value) {
  const num = Number(value) || 0;
  return `Rp ${num.toLocaleString('id-ID')}`;
}

export function formatDecimal(value, digits = 4) {
  const num = Number(value);
  if (Number.isNaN(num)) return '0.0000';
  return num.toFixed(digits);
}

export function formatPercent(value, digits = 2) {
  const num = (Number(value) || 0) * 100;
  return `${num.toFixed(digits)}%`;
}