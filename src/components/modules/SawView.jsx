import { useState } from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { DataTable } from '../ui/DataTable';
import { formatDecimal, formatRupiah } from '../../utils/formatters';

const SAW_TABS = [
  { id: 'X', label: '1. Matriks Keputusan (X)' },
  { id: 'R', label: '2. Matriks Ternormalisasi (R)' },
  { id: 'V', label: '3. Matriks Terbobot & Skor (Vi)' }
];

export function SawView({ sawResult, initialStep = 'R' }) {
  const [sawStep, setSawStep] = useState(initialStep);

  if (!sawResult) return null;

  const baseHeaders = [
    { label: 'Kode' },
    { label: 'Nama Tempat Makan' },
    { label: 'C1 (Harga)', align: 'right' },
    { label: 'C2 (Jarak)', align: 'right' },
    { label: 'C3 (Rating)', align: 'right' },
    { label: 'C4 (Menu)', align: 'right' },
    { label: 'C5 (Parkir)', align: 'right' }
  ];

  const headers =
    sawStep === 'V'
      ? [
          ...baseHeaders,
          {
            label: 'Nilai Preferensi (Vi)',
            align: 'right',
            className: 'bg-[#EA580C] text-white'
          },
          {
            label: 'Rank',
            align: 'center',
            className: 'bg-[#EA580C] text-white'
          }
        ]
      : baseHeaders;

  return (
    <Card
      title="Tahapan Perhitungan Simple Additive Weighting (SAW)"
      subtitle="Transparansi matriks keputusan awal, normalisasi Cost/Benefit, hingga skor preferensi akhir"
      action={
        <div className="flex flex-wrap gap-1.5">
          {SAW_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSawStep(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                sawStep === tab.id
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-4">
        {/* Info Acuan Rumus */}
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            <strong>Rumus Normalisasi:</strong> Cost = MIN(x) / x • Benefit = x / MAX(x)
          </span>
          <span className="font-mono text-slate-700">
            MIN C1={formatRupiah(sawResult.refs.C1)} | MIN C2={sawResult.refs.C2}m | MAX C3={sawResult.refs.C3} | MAX C4={sawResult.refs.C4} | MAX C5={sawResult.refs.C5}
          </span>
        </div>

        <DataTable darkHeader maxHeight="max-h-[540px]" headers={headers}>
          {sawResult.rows.map((row) => (
            <tr
              key={row.code}
              className={`hover:bg-slate-50 ${
                row.rank === 1 && sawStep === 'V' ? 'bg-orange-50/40' : ''
              }`}
            >
              <td className="p-3 font-bold text-slate-900">{row.code}</td>
              <td className="p-3 font-medium text-slate-800">{row.name}</td>

              {sawStep === 'X' && (
                <>
                  <td className="p-3 text-right tabular-nums">
                    {formatRupiah(row.c1_price)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {row.c2_distance} m
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {row.c3_rating}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {row.c4_menu_count}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {row.c5_parking_score}
                  </td>
                </>
              )}

              {sawStep === 'R' && (
                <>
                  <td className="p-3 text-right tabular-nums">
                    {formatDecimal(row.r.C1, 4)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {formatDecimal(row.r.C2, 4)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {formatDecimal(row.r.C3, 4)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {formatDecimal(row.r.C4, 4)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {formatDecimal(row.r.C5, 4)}
                  </td>
                </>
              )}

              {sawStep === 'V' && (
                <>
                  <td className="p-3 text-right tabular-nums">
                    {formatDecimal(row.w.C1, 4)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {formatDecimal(row.w.C2, 4)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {formatDecimal(row.w.C3, 4)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {formatDecimal(row.w.C4, 4)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {formatDecimal(row.w.C5, 4)}
                  </td>
                  <td className="p-3 text-right font-bold text-[#EA580C] tabular-nums">
                    {formatDecimal(row.score, 4)}
                  </td>
                  <td className="p-3 text-center">
                    <Badge variant={row.rank === 1 ? 'terracotta' : 'neutral'}>
                      #{row.rank}
                    </Badge>
                  </td>
                </>
              )}
            </tr>
          ))}
        </DataTable>
      </div>
    </Card>
  );
}