function StatCard({ title, value, icon: Icon, subtitle, trend }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.025]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
        </div>
        {Icon && <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Icon aria-hidden="true" className="h-5 w-5" /></div>}
      </div>
      {(subtitle || trend) && (
        <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
          {trend && <span className={trend.positive === false ? 'font-semibold text-rose-600' : 'font-semibold text-emerald-600'}>{trend.label}</span>}
          {subtitle}
        </p>
      )}
    </article>
  )
}

export default StatCard
