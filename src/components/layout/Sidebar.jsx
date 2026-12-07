import {
  LayoutDashboard,
  Database,
  Scale,
  Calculator,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

const MENU_ITEMS = [
  { id: 'dashboard', label: '1. Dashboard', icon: LayoutDashboard },
  { id: 'master', label: '2. Data Master', icon: Database },
  { id: 'ahp', label: '3. Pembobotan AHP', icon: Scale },
  { id: 'saw', label: '4. Perhitungan SAW', icon: Calculator },
  { id: 'evaluasi', label: '5. Hasil & Sensitivitas', icon: SlidersHorizontal }
];

export function Sidebar({
  activeMenu,
  onSelectMenu,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile
}) {
  const handleItemClick = (id) => {
    onSelectMenu(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Backdrop Gelap saat Drawer Terbuka di Ponsel */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-50 bg-[#0F172A] text-slate-300 flex flex-col shrink-0 transition-all duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20 w-64' : 'w-64'}`}
      >
        {/* Tombol Floating Minimize/Expand di Garis Tepi Kanan (Khusus Desktop) */}
        <button
          onClick={onToggleCollapse}
          title={isCollapsed ? 'Perlebar Sidebar' : 'Minimize Sidebar'}
          className="hidden lg:flex items-center justify-center w-6 h-6 rounded-full bg-[#0F172A] border border-slate-700 text-slate-300 hover:text-white hover:bg-[#EA580C] hover:border-[#EA580C] shadow-md absolute -right-3 top-6 z-50 transition cursor-pointer"
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Brand Identity */}
        <div
          className={`h-[73px] px-4 border-b border-slate-800 flex items-center ${
            isCollapsed ? 'lg:justify-center justify-between' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#EA580C] flex items-center justify-center text-white font-bold text-lg shadow-xs shrink-0">
              S
            </div>
            <div className={isCollapsed ? 'lg:hidden truncate' : 'truncate'}>
              <h1 className="text-white font-bold tracking-tight text-lg leading-tight">
                SIPKUL-UPN
              </h1>
              <p className="text-xs text-slate-400 truncate">
                SPK Kuliner AHP–SAW
              </p>
            </div>
          </div>

          {/* Tombol Tutup Drawer (Ponsel) */}
          <button
            onClick={onCloseMobile}
            title="Tutup Menu"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigasi Menu */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                  isCollapsed ? 'lg:justify-center px-2' : 'px-3.5'
                } ${
                  isActive
                    ? 'bg-[#EA580C] text-white shadow-xs'
                    : 'hover:bg-slate-800/70 text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className={isCollapsed ? 'lg:hidden truncate' : 'truncate'}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Status Koneksi Database */}
        <div
          className={`p-4 border-t border-slate-800 text-xs text-slate-400 flex items-center gap-2 ${
            isCollapsed ? 'lg:justify-center' : ''
          }`}
        >
          <span
            className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"
            title="Terhubung ke Supabase Cloud"
          />
          <span className={isCollapsed ? 'lg:hidden truncate' : 'truncate'}>
            Database: <strong className="text-slate-200">Supabase Cloud</strong>
          </span>
        </div>
      </aside>
    </>
  );
}