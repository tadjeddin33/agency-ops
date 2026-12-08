import { ArrowUpRight, CalendarDays, CircleDollarSign, FolderKanban, ReceiptText, Users } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { getAll as getProjects } from '../../services/projectsService.js'
import { getAll as getInvoices } from '../../services/invoicesService.js'
import { calculateInvoiceTotal, formatCurrency, formatDate } from '../../utils/formatters.js'
import { useServiceData } from '../../utils/useServiceData.js'

function DashboardPage() {
  const clients = useServiceData(getClients)
  const projects = useServiceData(getProjects)
  const invoices = useServiceData(getInvoices)
  const activeClients = clients.filter((client) => client.status === 'active').length
  const activeProjects = projects.filter((project) => project.status !== 'completed').length
  const outstanding = invoices
    .filter((invoice) => ['sent', 'overdue'].includes(invoice.status))
    .reduce((total, invoice) => total + calculateInvoiceTotal(invoice), 0)
  const paid = invoices
    .filter((invoice) => invoice.status === 'paid')
    .reduce((total, invoice) => total + calculateInvoiceTotal(invoice), 0)
  const clientNames = Object.fromEntries(clients.map((client) => [client.id, client.company]))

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
        <StatCard title="Active clients" value={activeClients} icon={Users} subtitle={`${clients.length} clients in your workspace`} />
        <StatCard title="Active projects" value={activeProjects} icon={FolderKanban} subtitle={`${projects.length} total projects`} />
        <StatCard title="Outstanding invoices" value={formatCurrency(outstanding)} icon={ReceiptText} subtitle="Sent and overdue invoices" />
        <StatCard title="Collected revenue" value={formatCurrency(paid)} icon={CircleDollarSign} subtitle="From paid invoices" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.025]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Project pulse</h3>
              <p className="mt-1 text-xs text-slate-500">A quick look at the work in motion</p>
            </div>
            <FolderKanban aria-hidden="true" className="h-5 w-5 text-slate-400" />
          </div>
          {projects.length ? (
            <div className="divide-y divide-slate-100">
              {projects.slice(0, 4).map((project) => (
                <div key={project.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{project.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{clientNames[project.clientId] ?? 'Unknown client'} <span className="px-1 text-slate-300">·</span> Due {formatDate(project.deadline)}</p>
                  </div>
                  <Badge status={project.status} />
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-8 text-sm text-slate-500">No projects yet.</div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.025]">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Recent invoices</h3>
              <p className="mt-1 text-xs text-slate-500">Keep an eye on your cash flow</p>
            </div>
            <ArrowUpRight aria-hidden="true" className="h-5 w-5 text-slate-400" />
          </div>
          {invoices.length ? (
            <div className="mt-4 space-y-4">
              {invoices.slice(0, 4).map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{invoice.invoiceNumber}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{clientNames[invoice.clientId] ?? 'Unknown client'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">{formatCurrency(calculateInvoiceTotal(invoice))}</p>
                    <Badge status={invoice.status} className="mt-1" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-sm text-slate-500">No invoices yet.</div>
          )}
        </div>
      </section>
    </div>
  )
}

export default DashboardPage
