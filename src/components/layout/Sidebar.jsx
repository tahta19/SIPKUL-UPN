import {
  LayoutDashboard,
  Database,
  Scale,
  Calculator,
  SlidersHorizontal
} from 'lucide-react';

const MENU_ITEMS = [
  { id: 'dashboard', label: '1. Dashboard', icon: LayoutDashboard },
  { id: 'master', label: '2. Data Master', icon: Database },
  { id: 'ahp', label: '3. Pembobotan AHP', icon: Scale },
  { id: 'saw', label: '4. Perhitungan SAW', icon: Calculator },
  { id: 'evaluasi', label: '5. Hasil & Sensitivitas', icon: SlidersHorizontal }
];

export function Sidebar({ activeMenu, onSelectMenu }) {
  return (
    <aside className="w-64 bg-[#0F172A] text-slate-300 flex flex-col shrink-0">
      {/* Brand Identity */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EA580C] flex items-center justify-center text-white font-bold text-lg shadow-xs">
            S
          </div>
          <div>
            <h1 className="text-white font-bold tracking-tight text-lg leading-tight">
              SIPKUL-UPN
            </h1>
            <p className="text-xs text-slate-400">SPK Kuliner AHP–SAW</p>
          </div>
        </div>
      </div>

      {/* Navigasi Menu */}
      <nav className="flex-1 p-4 space-y-1.5">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeMenu === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectMenu(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                isActive
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'hover:bg-slate-800/70 text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Status Koneksi Database */}
      <div className="p-4 border-t border-slate-800 text-xs text-slate-400 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>
          Database: <strong className="text-slate-200">Supabase Cloud</strong>
        </span>
      </div>
    </aside>
  );
}