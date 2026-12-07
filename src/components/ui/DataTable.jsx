export function DataTable({
  headers,
  children,
  darkHeader = false,
  maxHeight = 'max-h-[540px]'
}) {
  return (
    <div
      className={`overflow-x-auto ${maxHeight} border border-slate-200 rounded-lg`}
    >
      <table className="w-full text-sm text-left border-collapse">
        <thead
          className={`text-xs uppercase sticky top-0 z-10 ${
            darkHeader
              ? 'bg-[#0F172A] text-slate-100'
              : 'bg-slate-50 text-slate-600 border-b border-slate-200'
          }`}
        >
          <tr>
            {headers.map((h, idx) => (
              <th
                key={idx}
                className={`py-3 px-4 font-semibold tracking-wider ${
                  h.align === 'right'
                    ? 'text-right'
                    : h.align === 'center'
                    ? 'text-center'
                    : 'text-left'
                } ${h.className || ''}`}
              >
                {h.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">{children}</tbody>
      </table>
    </div>
  );
}