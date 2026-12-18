import { useState, useMemo } from 'react';
import { ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { formatDecimal, formatRupiah } from '../../utils/formatters';

const SAW_TABS = [
  { id: 'X', label: '1. Matriks Keputusan (X)' },
  { id: 'R', label: '2. Matriks Ternormalisasi (R)' },
  { id: 'V', label: '3. Matriks Terbobot & Skor (Vi)' }
];

export function SawView({ sawResult, initialStep = 'R' }) {
  const [sawStep, setSawStep] = useState(initialStep);
  const [sortBy, setSortBy] = useState(initialStep === 'V' ? 'rank' : 'code');
  const [sortOrder, setSortOrder] = useState('asc');

  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(columnKey);
      // Khusus skor Vi, default pertama kali klik langsung dari terbesar (desc)
      setSortOrder(columnKey === 'score' ? 'desc' : 'asc');
    }
  };

  const sortedRows = useMemo(() => {
    if (!sawResult?.rows) return [];
    const copy = [...sawResult.rows];

    copy.sort((a, b) => {
      let comparison = 0;

      if (sortBy === 'code') {
        const numA = parseInt(String(a.code).match(/\d+/)?.[0] || 0, 10);
        const numB = parseInt(String(b.code).match(/\d+/)?.[0] || 0, 10);
        comparison = numA - numB;
      } else if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'rank') {
        comparison = a.rank - b.rank;
      } else if (sortBy === 'score') {
        comparison = a.score - b.score;
      } else if (['C1', 'C2', 'C3', 'C4', 'C5'].includes(sortBy)) {
        if (sawStep === 'X') {
          const mapKey = {
            C1: 'c1_price',
            C2: 'c2_distance',
            C3: 'c3_rating',
            C4: 'c4_menu_count',
            C5: 'c5_parking_score'
          };
          comparison = Number(a[mapKey[sortBy]]) - Number(b[mapKey[sortBy]]);
        } else if (sawStep === 'R') {
          comparison = Number(a.r[sortBy]) - Number(b.r[sortBy]);
        } else {
          comparison = Number(a.w[sortBy]) - Number(b.w[sortBy]);
        }
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return copy;
  }, [sawResult, sortBy, sortOrder, sawStep]);

  if (!sawResult) return null;

  const renderSortIcon = (columnKey, isOrange = false) => {
    if (sortBy !== columnKey) {
      return (
        <ArrowUpDown
          className={`w-3.5 h-3.5 shrink-0 ${
            isOrange ? 'text-orange-200' : 'text-slate-400'
          }`}
        />
      );
    }
    return sortOrder === 'asc' ? (
      <ArrowUp
        className={`w-3.5 h-3.5 shrink-0 ${
          isOrange ? 'text-white' : 'text-[#EA580C]'
        }`}
      />
    ) : (
      <ArrowDown
        className={`w-3.5 h-3.5 shrink-0 ${
          isOrange ? 'text-white' : 'text-[#EA580C]'
        }`}
      />
    );
  };

  const baseHeaders = [
    { key: 'code', label: 'KODE', align: 'left' },
    { key: 'name', label: 'NAMA TEMPAT MAKAN', align: 'left' },
    { key: 'C1', label: 'C1 (HARGA)', align: 'right' },
    { key: 'C2', label: 'C2 (JARAK)', align: 'right' },
    { key: 'C3', label: 'C3 (RATING)', align: 'right' },
    { key: 'C4', label: 'C4 (MENU)', align: 'right' },
    { key: 'C5', label: 'C5 (PARKIR)', align: 'right' }
  ];

  const headers =
    sawStep === 'V'
      ? [
          ...baseHeaders,
          {
            key: 'score',
            label: 'NILAI PREFERENSI (VI)',
            align: 'right',
            isOrange: true
          },
          {
            key: 'rank',
            label: 'RANK',
            align: 'center',
            isOrange: true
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
              onClick={() => {
                setSawStep(tab.id);
                if (tab.id !== 'V' && (sortBy === 'rank' || sortBy === 'score')) {
                  setSortBy('code');
                  setSortOrder('asc');
                }
              }}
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

        {/* Tabel dengan Header yang Bisa Diklik untuk Sort */}
        <div className="overflow-x-auto overflow-y-auto max-h-[540px] rounded-xl border border-slate-200">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="sticky top-0 z-10 text-xs uppercase tracking-wider bg-slate-900 text-white">
              <tr>
                {headers.map((h) => (
                  <th
                    key={h.key}
                    onClick={() => handleSort(h.key)}
                    title={`Urutkan berdasarkan ${h.label}`}
                    className={`p-3 font-semibold select-none cursor-pointer transition ${
                      h.isOrange
                        ? 'bg-[#EA580C] hover:bg-orange-600 text-white'
                        : 'hover:bg-slate-800'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-1.5 ${
                        h.align === 'right'
                          ? 'justify-end'
                          : h.align === 'center'
                          ? 'justify-center'
                          : 'justify-start'
                      }`}
                    >
                      <span>{h.label}</span>
                      {renderSortIcon(h.key, h.isOrange)}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 bg-white">
              {sortedRows.map((row) => (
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
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}