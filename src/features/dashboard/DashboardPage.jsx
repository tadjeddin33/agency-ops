import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, CheckCircle2, CircleDollarSign, FolderKanban, ReceiptText, Users } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { getAll as getProjects, calculateProgress } from '../../services/projectsService.js'
import { getAll as getInvoices, getInvoicesSummary } from '../../services/invoicesService.js'
import { formatDate, formatInvoiceAmount } from '../../utils/formatters.js'
import { useServiceData } from '../../utils/useServiceData.js'

function DashboardPage() {
  const navigate = useNavigate()
  const clients = useServiceData(getClients)
  const projects = useServiceData(getProjects)
  const invoices = useServiceData(getInvoices)
  const clientNames = Object.fromEntries(clients.map((client) => [client.id, client.company]))
  const invoiceSummary = getInvoicesSummary(invoices)
  const activeClients = clients.filter((client) => client.status === 'active').length
  const activeProjects = projects.filter((project) => ['planning', 'in_progress'].includes(project.status)).length
  const openInvoices = invoices.filter((invoice) => ['sent', 'overdue'].includes(invoice.status))
  const pendingCount = openInvoices.filter((invoice) => invoice.status === 'sent').length
  const overdueCount = openInvoices.filter((invoice) => invoice.status === 'overdue').length
  const openAmount = invoiceSummary.pendingAmount + invoiceSummary.overdueAmount

  // Service snapshots keep the overview reactive; progress and money totals are derived from current records.
  const activeProjectList = useMemo(() => projects
    .filter((project) => project.status !== 'completed')
    .sort((first, second) => (first.deadline ?? '').localeCompare(second.deadline ?? ''))
    .slice(0, 4), [projects])
  const invoiceList = useMemo(() => {
    const recentFirst = (first, second) => (second.issueDate ?? '').localeCompare(first.issueDate ?? '')
    const unpaid = invoices.filter((invoice) => invoice.status !== 'paid').sort(recentFirst)
    const paid = invoices.filter((invoice) => invoice.status === 'paid').sort(recentFirst)
    return [...unpaid, ...paid].slice(0, 5)
  }, [invoices])

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">Agency overview</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Welcome to AgencyOps</h2>
          <p className="mt-2 text-sm text-slate-500">Here’s what’s happening across your agency today.</p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm">
          <CalendarDays aria-hidden="true" className="h-4 w-4 text-slate-400" />
          Workspace overview
        </div>
      </section>

      <section aria-label="Agency metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total revenue" value={formatInvoiceAmount(invoiceSummary.paidAmount)} icon={CircleDollarSign} subtitle="From paid invoices" />
        <StatCard title="Pending / overdue" value={formatInvoiceAmount(openAmount)} icon={ReceiptText} subtitle={`${openInvoices.length} open · ${pendingCount} pending · ${overdueCount} overdue`} />
        <StatCard title="Active clients" value={activeClients} icon={Users} subtitle={`${clients.length} total clients`} />
        <StatCard title="Active projects" value={activeProjects} icon={FolderKanban} subtitle={`${projects.length} total projects`} />
      </section>

      <section aria-label="Quick actions" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/2.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Quick actions</h3>
          <p className="mt-1 text-xs text-slate-500">Jump to a key part of your workspace.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" icon={Users} onClick={() => navigate('/clients')}>Clients</Button>
          <Button variant="secondary" size="sm" icon={FolderKanban} onClick={() => navigate('/projects')}>Projects</Button>
          <Button variant="secondary" size="sm" icon={ReceiptText} onClick={() => navigate('/invoices')}>Invoices</Button>
        </div>
      </section>

      <section aria-label="Operations overview" className="grid gap-5 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/2.5">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Recent / active projects</h3>
              <p className="mt-1 text-xs text-slate-500">Deadlines and task progress for work in motion</p>
            </div>
            <Button variant="ghost" size="sm" icon={ArrowUpRight} aria-label="Open projects" onClick={() => navigate('/projects')} className="px-2" />
          </div>
          {activeProjectList.length ? (
            <div className="divide-y divide-slate-100">
              {activeProjectList.map((project) => {
                const tasks = project.tasks ?? []
                const doneCount = tasks.filter((task) => task.status === 'done').length
                const progress = calculateProgress(tasks)

                return (
                  <article key={project.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="truncate text-sm font-semibold text-slate-800">{project.title}</h4>
                        <p className="mt-1 text-xs text-slate-500">{clientNames[project.clientId] ?? 'Unknown Client'} <span className="px-1 text-slate-300">·</span> Due {formatDate(project.deadline)}</p>
                      </div>
                      <Badge status={project.status} />
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-indigo-500 transition-[width]" style={{ width: `${progress}%` }} />
                      </div>
                      <span className="shrink-0 text-xs text-slate-500">{progress}% · {doneCount}/{tasks.length} done</span>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <EmptyState icon={FolderKanban} title="No active projects" description="Projects that are not completed will appear here." actionLabel="View projects" onAction={() => navigate('/projects')} />
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/2.5">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Unpaid &amp; recent invoices</h3>
              <p className="mt-1 text-xs text-slate-500">Unpaid invoices first, followed by recent payments</p>
            </div>
            <Button variant="ghost" size="sm" icon={ArrowUpRight} aria-label="Open invoices" onClick={() => navigate('/invoices')} className="px-2" />
          </div>
          {invoiceList.length ? (
            <div className="divide-y divide-slate-100">
              {invoiceList.map((invoice) => (
                <article key={invoice.id} className="flex items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{invoice.invoiceNumber}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">{clientNames[invoice.clientId] ?? 'Unknown Client'}</p>
                    <p className="mt-1 text-xs text-slate-400">Due {formatDate(invoice.dueDate)}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-slate-800">{formatInvoiceAmount(invoice.amount)}</p>
                    <Badge status={invoice.status} className="mt-1" />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={CheckCircle2} title="No invoices yet" description="New client invoices will appear here." actionLabel="View invoices" onAction={() => navigate('/invoices')} />
          )}
        </div>
      </section>
    </div>
  )
}

export default DashboardPage
