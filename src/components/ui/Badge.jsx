const VARIANTS = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  terracotta: 'bg-orange-50 text-[#EA580C] border-orange-200',
  cost: 'bg-amber-50 text-amber-800 border-amber-200',
  benefit: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200'
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        VARIANTS[variant] || VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}