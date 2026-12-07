import { CheckCircle2, AlertTriangle, Menu } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { formatDecimal } from '../../utils/formatters';

const PAGE_TITLES = {
  dashboard: 'Dashboard Ringkasan Keputusan',
  master: 'Manajemen Data Master (Kriteria & Alternatif)',
  ahp: 'Modul Pembobotan Kriteria (AHP White-Box)',
  saw: 'Modul Perhitungan Pemeringkatan (SAW White-Box)',
  evaluasi: 'Hasil Akhir & Analisis Sensitivitas'
};

export function Header({
  activeMenu,
  ahpResult,
  totalAlternatives,
  onOpenMobileMenu
}) {
  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        {/* Tombol Buka Menu di Ponsel */}
        <button
          onClick={onOpenMobileMenu}
          aria-label="Buka Menu Navigasi"
          className="lg:hidden p-2 -ml-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
            {PAGE_TITLES[activeMenu] || 'SIPKUL-UPN'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            Studi Kasus: Tempat Makan Sekitar UPN &quot;Veteran&quot; Jawa Timur
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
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
        <Badge variant="neutral">{totalAlternatives} Alternatif</Badge>
      </div>
    </header>
  );
}