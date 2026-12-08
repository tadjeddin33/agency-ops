const colors = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  inactive: 'bg-slate-100 text-slate-600 ring-slate-500/15',
  paid: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  overdue: 'bg-rose-50 text-rose-700 ring-rose-600/15',
  sent: 'bg-blue-50 text-blue-700 ring-blue-600/15',
  draft: 'bg-slate-100 text-slate-600 ring-slate-500/15',
  planning: 'bg-violet-50 text-violet-700 ring-violet-600/15',
  in_progress: 'bg-blue-50 text-blue-700 ring-blue-600/15',
  review: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  todo: 'bg-slate-100 text-slate-600 ring-slate-500/15',
  doing: 'bg-blue-50 text-blue-700 ring-blue-600/15',
  done: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
}

function Badge({ status, children, className = '' }) {
  const label = children ?? status?.replaceAll('_', ' ')

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${colors[status] ?? 'bg-slate-100 text-slate-600 ring-slate-500/15'} ${className}`}>
      {label}
    </span>
  )
}

export default Badge
