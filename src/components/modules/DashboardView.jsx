import { Award } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { Card } from '../ui/Card';
import { formatDecimal, formatRupiah } from '../../utils/formatters';

export function DashboardView({ criteria, alternatives, ahpResult, sawResult }) {
  if (!ahpResult || !sawResult) return null;

  const top1 = sawResult.ranked?.[0];
  const chartData = criteria.map((c) => ({
    name: `${c.code} (${c.name})`,
    bobot: Number(((ahpResult.weightMap[c.code] || 0) * 100).toFixed(2))
  }));

  return (
    <div className="space-y-6">
      {/* Row 1: 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs font-medium text-slate-500">Total Kriteria</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {criteria.length} Kriteria
          </p>
          <p className="text-xs text-slate-500 mt-1">2 Cost • 3 Benefit</p>
        </Card>

        <Card>
          <p className="text-xs font-medium text-slate-500">Total Alternatif</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {alternatives.length} Tempat
          </p>
          <p className="text-xs text-slate-500 mt-1">Tersimpan di Supabase</p>
        </Card>

        <Card>
          <p className="text-xs font-medium text-slate-500">
            Consistency Ratio (CR)
          </p>
          <p
            className={`text-2xl font-bold mt-1 tabular-nums ${
              ahpResult.isConsistent ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {formatDecimal(ahpResult.cr, 4)}
          </p>
          <p
            className={`text-xs mt-1 ${
              ahpResult.isConsistent ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            Batas Syarat: ≤ 0,1000
          </p>
        </Card>

        <Card className="bg-orange-50/70 border-orange-200">
          <p className="text-xs font-semibold text-[#EA580C] flex items-center gap-1">
            <Award className="w-3.5 h-3.5" /> Rekomendasi Peringkat #1
          </p>
          <p className="text-base font-bold text-slate-900 mt-1 truncate">
            {top1 ? `${top1.code} - ${top1.name}` : '-'}
          </p>
          <p className="text-xs font-semibold text-slate-700 mt-1 tabular-nums">
            Skor Preferensi (Vi): {top1 ? formatDecimal(top1.score, 4) : '-'}
          </p>
        </Card>
      </div>

      {/* Row 2: Grafik Bobot & Top 5 Ranking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title="Bobot Prioritas Kriteria (Hasil AHP)"
          subtitle="Persentase bobot hasil perhitungan Eigenvector"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ left: 20, right: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" unit="%" tick={{ fontSize: 12 }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={125}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="bobot" fill="#EA580C" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Top 5 Rekomendasi Tempat Makan (Skor SAW)"
          subtitle="Alternatif terbaik berdasarkan skor preferensi tertinggi"
        >
          <div className="space-y-3">
            {sawResult.ranked.slice(0, 5).map((item) => (
              <div
                key={item.code}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      item.rank === 1
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    #{item.rank}
                  </span>
                  <div className="truncate">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatRupiah(item.c1_price)} • {item.c2_distance}m • ★{' '}
                      {item.c3_rating}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-sm text-slate-900 tabular-nums ml-3">
                  {formatDecimal(item.score, 4)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}