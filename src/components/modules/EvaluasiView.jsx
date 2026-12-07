import { useState, useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { DataTable } from '../ui/DataTable';
import { calculateSAW } from '../../utils/spkEngine';
import { formatDecimal, formatPercent } from '../../utils/formatters';

export function EvaluasiView({ criteria, alternatives, ahpResult, sawResult }) {
  const [simWeights, setSimWeights] = useState(null);

  const activeWeights = simWeights || ahpResult?.weightMap;

  const simSawResult = useMemo(() => {
    if (!activeWeights || alternatives.length === 0) return null;
    return calculateSAW(alternatives, activeWeights);
  }, [alternatives, activeWeights]);

  if (!ahpResult || !sawResult || !simSawResult || !activeWeights) return null;

  const handleSliderChange = (targetCode, newVal) => {
    const val = Math.min(0.95, Math.max(0.01, Number(newVal)));
    const remaining = 1 - val;
    const otherCodes = Object.keys(activeWeights).filter((k) => k !== targetCode);
    const otherSum = otherCodes.reduce((sum, k) => sum + activeWeights[k], 0);

    const updated = { [targetCode]: val };
    otherCodes.forEach((k) => {
      updated[k] =
        otherSum > 0
          ? (activeWeights[k] / otherSum) * remaining
          : remaining / otherCodes.length;
    });
    setSimWeights(updated);
  };

  // Data Stacked Bar Top 10
  const stackedData = sawResult.ranked.slice(0, 10).map((item) => ({
    code: item.code,
    name: item.name,
    Harga: Number(item.w.C1.toFixed(4)),
    Jarak: Number(item.w.C2.toFixed(4)),
    Rating: Number(item.w.C3.toFixed(4)),
    Menu: Number(item.w.C4.toFixed(4)),
    Layanan: Number(item.w.C5.toFixed(4))
  }));

  return (
    <div className="space-y-6">
      {/* Bagian 1: Grafik Kontribusi Kriteria Top 10 */}
      <Card
        title="Analisis Kontribusi Kriteria (Top 10 Alternatif)"
        subtitle="Komposisi kontribusi skor masing-masing kriteria pembentuk nilai preferensi akhir (Vi)"
      >
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stackedData}
              margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="code" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 1]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Harga" stackId="a" fill="#EA580C" />
              <Bar dataKey="Jarak" stackId="a" fill="#0F172A" />
              <Bar dataKey="Rating" stackId="a" fill="#10B981" />
              <Bar dataKey="Menu" stackId="a" fill="#F59E0B" />
              <Bar
                dataKey="Layanan"
                stackId="a"
                fill="#0284C7"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Bagian 2: Simulator Analisis Sensitivitas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          title="Simulator Sensitivitas Bobot"
          subtitle="Auto-normalize total bobot = 100%"
          className="h-fit"
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSimWeights(null)}
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </Button>
          }
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              Geser bobot salah satu kriteria untuk menguji stabilitas peringkat rekomendasi.
            </p>
            {criteria.map((c) => (
              <div key={c.code} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">
                    {c.code} - {c.name}
                  </span>
                  <span className="text-[#EA580C] tabular-nums">
                    {formatPercent(activeWeights[c.code])}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.90"
                  step="0.01"
                  value={activeWeights[c.code] || 0}
                  onChange={(e) => handleSliderChange(c.code, e.target.value)}
                  className="w-full accent-[#EA580C] cursor-pointer"
                />
              </div>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-2">
          <Card
            title="Perbandingan Peringkat Awal (AHP) vs. Hasil Simulasi"
            subtitle="Deteksi otomatis perubahan urutan ranking akibat pergeseran bobot"
          >
            <DataTable
              maxHeight="max-h-[540px]"
              headers={[
                { label: 'Kode' },
                { label: 'Nama Tempat Makan' },
                { label: 'Rank Awal', align: 'center' },
                { label: 'Rank Simulasi', align: 'center' },
                { label: 'Skor Simulasi', align: 'right' },
                { label: 'Perubahan', align: 'center' }
              ]}
            >
              {simSawResult.ranked.map((simItem) => {
                const origItem = sawResult.rows.find(
                  (r) => r.code === simItem.code
                );
                const diff = (origItem?.rank || simItem.rank) - simItem.rank;

                return (
                  <tr key={simItem.code} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">
                      {simItem.code}
                    </td>
                    <td className="p-3 font-medium text-slate-800">
                      {simItem.name}
                    </td>
                    <td className="p-3 text-center font-semibold text-slate-500">
                      #{origItem?.rank}
                    </td>
                    <td className="p-3 text-center font-bold text-slate-900">
                      #{simItem.rank}
                    </td>
                    <td className="p-3 text-right tabular-nums font-medium">
                      {formatDecimal(simItem.score, 4)}
                    </td>
                    <td className="p-3 text-center">
                      {diff > 0 && <Badge variant="success">▲ +{diff}</Badge>}
                      {diff < 0 && <Badge variant="danger">▼ {diff}</Badge>}
                      {diff === 0 && <Badge variant="neutral">= Tetap</Badge>}
                    </td>
                  </tr>
                );
              })}
            </DataTable>
          </Card>
        </div>
      </div>
    </div>
  );
}