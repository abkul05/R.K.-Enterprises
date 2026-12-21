const STYLE_MAP = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  IN_PRODUCTION: 'bg-amber-50 text-amber-800 border-amber-200',
  QUALITY_CHECK: 'bg-sky-50 text-sky-700 border-sky-200',
  SHIPPED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  QUOTED: 'bg-sky-50 text-sky-700 border-sky-200',
  PENDING: 'bg-slate-100 text-slate-700 border-slate-200',
  OPEN: 'bg-amber-50 text-amber-800 border-amber-200',
  DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
  CREATED: 'bg-slate-100 text-slate-600 border-slate-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  DISCONTINUED: 'bg-rose-50 text-rose-700 border-rose-200',
  BULK: 'bg-brass-light text-brass-dark border-brass/30',
  RETAIL: 'bg-slate-100 text-slate-700 border-slate-200',
  LIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DEMO: 'bg-amber-50 text-amber-800 border-amber-200',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const classes = STYLE_MAP[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${classes}`}>
      {key.replaceAll('_', ' ')}
    </span>
  );
}
