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

export const PRICE_OPTIONS = [
  { value: 25000, label: 'Rp 1 – Rp 25.000' },
  { value: 50000, label: 'Rp 25.000 – Rp 50.000' },
  { value: 75000, label: 'Rp 50.000 – Rp 75.000' },
  { value: 100000, label: 'Rp 75.000 – Rp 100.000' },
  { value: 150000, label: 'Rp 100.000 – Rp 150.000+' }
];

export const PARKING_OPTIONS = [
  {
    value: 1,
    label: 'Tidak ada lahan parkir khusus / pinggir jalan tanpa penjaga',
    short: 'Pinggir jalan (tanpa penjaga)'
  },
  {
    value: 2,
    label: 'Ada lahan parkir, tapi tanpa penjaga',
    short: 'Ada lahan parkir (tanpa penjaga)'
  },
  {
    value: 3,
    label: 'Lahan parkir memadai dan ada penjaga',
    short: 'Memadai & ada penjaga'
  }
];

export function formatParkingLabel(value, useShort = true) {
  const found = PARKING_OPTIONS.find((opt) => opt.value === Number(value));
  if (!found) return '-';
  return useShort ? found.short : found.label;
}