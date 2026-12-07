const BUTTON_VARIANTS = {
  primary:
    'bg-[#EA580C] hover:bg-orange-700 text-white shadow-xs disabled:bg-slate-300 disabled:text-slate-500',
  secondary:
    'bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-50',
  outline:
    'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 disabled:opacity-50',
  danger:
    'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 disabled:opacity-50'
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const sizeClass =
    size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm';

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition cursor-pointer disabled:cursor-not-allowed ${
        BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary
      } ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}