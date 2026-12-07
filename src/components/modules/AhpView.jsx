import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { DataTable } from '../ui/DataTable';
import { formatDecimal, formatPercent } from '../../utils/formatters';

const SAATY_OPTIONS = [
  { val: 9, label: '9 - Mutlak lebih penting' },
  { val: 7, label: '7 - Sangat lebih penting' },
  { val: 5, label: '5 - Lebih penting' },
  { val: 3, label: '3 - Sedikit lebih penting' },
  { val: 1, label: '1 - Sama penting' },
  { val: 0.333333, label: '1/3 (0.33) - Sedikit kurang penting' },
  { val: 0.2, label: '1/5 (0.20) - Kurang penting' },
  { val: 0.142857, label: '1/7 (0.14) - Sangat kurang penting' },
  { val: 0.111111, label: '1/9 (0.11) - Mutlak kurang penting' }
];

export function AhpView({
  criteria,
  ahpResult,
  saving,
  onPairwiseChange,
  onSaveAhp
}) {
  if (!ahpResult) return null;

  return (
    <div className="space-y-6">
      {/* Step 1: Matriks Perbandingan Berpasangan */}
      <Card
        title="Step 1: Matriks Perbandingan Berpasangan (Skala Saaty 1–9)"
        subtitle="Ubah dropdown di segitiga kanan atas; nilai kebalikan (resiprokal) dan bobot otomatis terhitung"
        action={
          <Button
            onClick={onSaveAhp}
            disabled={saving || !ahpResult.isConsistent}
          >
            {saving ? 'Menyimpan...' : 'Simpan Bobot ke Database'}
          </Button>
        }
      >
        <DataTable
          darkHeader
          maxHeight="max-h-none"
          headers={[
            { label: 'Kriteria' },
            ...criteria.map((c) => ({
              label: `${c.code} (${c.name})`,
              align: 'right'
            }))
          ]}
        >
          {criteria.map((rowCrit, i) => (
            <tr key={rowCrit.code}>
              <td className="p-3 font-bold bg-slate-50 text-slate-900">
                {rowCrit.code} - {rowCrit.name}
              </td>
              {criteria.map((colCrit, j) => {
                const val = ahpResult.matrix[i][j];
                if (i === j) {
                  return (
                    <td
                      key={colCrit.code}
                      className="p-3 text-right bg-slate-100 font-semibold text-slate-500 tabular-nums"
                    >
                      1.0000
                    </td>
                  );
                }
                if (i < j) {
                  return (
                    <td key={colCrit.code} className="p-2 text-right">
                      <select
                        value={val}
                        onChange={(e) =>
                          onPairwiseChange(
                            rowCrit.code,
                            colCrit.code,
                            e.target.value
                          )
                        }
                        className="px-2.5 py-1.5 border border-orange-300 bg-orange-50/40 rounded-lg text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#EA580C]"
                      >
                        {SAATY_OPTIONS.map((opt) => (
                          <option key={opt.val} value={opt.val}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  );
                }
                return (
                  <td
                    key={colCrit.code}
                    className="p-3 text-right text-slate-600 tabular-nums"
                  >
                    {formatDecimal(val, 4)}
                  </td>
                );
              })}
            </tr>
          ))}
          <tr className="bg-slate-100 font-bold text-slate-900">
            <td className="p-3">JUMLAH KOLOM</td>
            {ahpResult.colSums.map((sum, idx) => (
              <td key={idx} className="p-3 text-right tabular-nums">
                {formatDecimal(sum, 4)}
              </td>
            ))}
          </tr>
        </DataTable>
      </Card>

      {/* Step 2: Normalisasi & Eigenvector */}
      <Card
        title="Step 2: Matriks Normalisasi & Bobot Prioritas (Eigenvector)"
        subtitle="Setiap sel dibagi dengan jumlah kolomnya, lalu dirata-rata per baris menjadi bobot prioritas"
      >
        <DataTable
          maxHeight="max-h-none"
          headers={[
            { label: 'Kriteria' },
            ...criteria.map((c) => ({ label: c.code, align: 'right' })),
            {
              label: 'Bobot Prioritas (W)',
              align: 'right',
              className: 'bg-orange-50 text-[#EA580C]'
            }
          ]}
        >
          {criteria.map((c, i) => (
            <tr key={c.code} className="hover:bg-slate-50">
              <td className="p-3 font-semibold text-slate-900">
                {c.code} - {c.name}
              </td>
              {ahpResult.normalizedMatrix[i].map((val, j) => (
                <td key={j} className="p-3 text-right tabular-nums">
                  {formatDecimal(val, 4)}
                </td>
              ))}
              <td className="p-3 text-right font-bold bg-orange-50/60 text-[#EA580C] tabular-nums">
                {formatDecimal(ahpResult.weights[i], 4)} (
                {formatPercent(ahpResult.weights[i])})
              </td>
            </tr>
          ))}
        </DataTable>
      </Card>

      {/* Step 3 & 4: Weighted Sum & Uji Konsistensi */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          title="Step 3: Weighted Sum & Consistency Vector"
          subtitle="Perkalian matriks awal dengan bobot prioritas"
        >
          <DataTable
            maxHeight="max-h-none"
            headers={[
              { label: 'Kriteria' },
              { label: 'Weighted Sum', align: 'right' },
              { label: 'Consistency Vector', align: 'right' }
            ]}
          >
            {criteria.map((c, i) => (
              <tr key={c.code}>
                <td className="p-3 font-semibold">{c.code}</td>
                <td className="p-3 text-right tabular-nums">
                  {formatDecimal(ahpResult.weightedSum[i], 4)}
                </td>
                <td className="p-3 text-right tabular-nums">
                  {formatDecimal(ahpResult.consistencyVector[i], 4)}
                </td>
              </tr>
            ))}
          </DataTable>
        </Card>

        <Card
          title="Step 4: Pengujian Rasio Konsistensi (CR ≤ 0,10)"
          subtitle="Validasi konsistensi logis penilaian perbandingan"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-lg">
                <span className="text-xs text-slate-500">
                  Lambda Maks (λmaks)
                </span>
                <p className="font-bold text-base text-slate-900 tabular-nums mt-0.5">
                  {formatDecimal(ahpResult.lambdaMax, 4)}
                </p>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-lg">
                <span className="text-xs text-slate-500">
                  Random Index (RI, n={criteria.length})
                </span>
                <p className="font-bold text-base text-slate-900 tabular-nums mt-0.5">
                  {formatDecimal(ahpResult.ri, 2)}
                </p>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-lg">
                <span className="text-xs text-slate-500">
                  Consistency Index (CI)
                </span>
                <p className="font-bold text-base text-slate-900 tabular-nums mt-0.5">
                  {formatDecimal(ahpResult.ci, 4)}
                </p>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-lg">
                <span className="text-xs text-slate-500">
                  Consistency Ratio (CR)
                </span>
                <p className="font-bold text-base text-slate-900 tabular-nums mt-0.5">
                  {formatDecimal(ahpResult.cr, 4)}
                </p>
              </div>
            </div>

            <div
              className={`p-3.5 rounded-lg text-xs font-semibold border ${
                ahpResult.isConsistent
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {ahpResult.isConsistent
                ? `VALID & KONSISTEN: Nilai CR (${formatDecimal(
                    ahpResult.cr,
                    4
                  )}) ≤ 0,10. Bobot siap digunakan pada tahap SAW.`
                : `TIDAK KONSISTEN: Nilai CR (${formatDecimal(
                    ahpResult.cr,
                    4
                  )}) > 0,10. Silakan perbaiki perbandingan pada Step 1.`}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}