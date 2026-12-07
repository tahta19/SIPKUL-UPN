import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { formatDecimal } from '../../utils/formatters';

const PAGE_TITLES = {
  dashboard: 'Dashboard Ringkasan Keputusan',
  master: 'Manajemen Data Master (Kriteria & Alternatif)',
  ahp: 'Modul Pembobotan Kriteria (AHP White-Box)',
  saw: 'Modul Perhitungan Pemeringkatan (SAW White-Box)',
  evaluasi: 'Hasil Akhir & Analisis Sensitivitas'
};

export function Header({ activeMenu, ahpResult, totalAlternatives }) {
  return (
    <header className="bg-white border-b border-slate-200 px-8 py-4 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900 tracking-tight">
          {PAGE_TITLES[activeMenu] || 'SIPKUL-UPN'}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Studi Kasus: Pemilihan Tempat Makan Sekitar Kampus UPN &quot;Veteran&quot; Jawa Timur
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        {ahpResult && (
          <Badge variant={ahpResult.isConsistent ? 'success' : 'danger'}>
            {ahpResult.isConsistent ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5" />
            )}
            CR: {formatDecimal(ahpResult.cr, 4)} (
            {ahpResult.isConsistent ? 'KONSISTEN' : 'TIDAK KONSISTEN'})
          </Badge>
        )}
        <Badge variant="neutral">{totalAlternatives} Alternatif Aktif</Badge>
      </div>
    </header>
  );
}