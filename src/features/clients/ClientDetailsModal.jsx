import { Building2, CalendarDays, Mail, Phone, ReceiptText, FolderKanban } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { getClientWithStats } from '../../services/clientsService.js'
import { calculateInvoiceTotal, formatCurrency, formatDate } from '../../utils/formatters.js'

function ClientDetailsModal({ clientId, onClose }) {
  const client = clientId ? getClientWithStats(clientId) : null

  return (
    <Modal
      open={Boolean(clientId)}
      onClose={onClose}
      title={client?.company ?? 'Client details'}
      footer={<Button variant="secondary" onClick={onClose}>Close</Button>}
    >
      {client ? (
        <div className="space-y-6">
          <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                <Building2 aria-hidden="true" className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{client.name}</p>
                <p className="mt-0.5 truncate text-sm text-slate-500">{client.company}</p>
              </div>
            </div>
            <Badge status={client.status} />
          </section>

          <section aria-label="Client contact details" className="grid gap-3 sm:grid-cols-2">
            <div className="flex min-w-0 items-center gap-2.5 text-sm text-slate-600">
              <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate">{client.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-slate-600">
              <Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
              {client.phone || 'No phone number'}
            </div>
            <div className="flex items-center gap-2.5 text-sm text-slate-500 sm:col-span-2">
              <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
              Client since {formatDate(client.createdAt)}
            </div>
          </section>

          <section aria-label="Client summary metrics" className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-xl border border-slate-200 p-3 sm:p-4">
              <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Projects</p>
              <p className="mt-1.5 text-lg font-semibold text-slate-900">{client.projects.length}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 sm:p-4">
              <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Total billed</p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900 sm:text-base">{formatCurrency(client.totalBilled)}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 sm:p-4">
              <p className="text-[11px] font-medium text-slate-500 sm:text-xs">Paid</p>
              <p className="mt-1.5 text-sm font-semibold text-slate-900 sm:text-base">{formatCurrency(client.totalPaid)}</p>
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <FolderKanban aria-hidden="true" className="h-4 w-4 text-slate-400" />
                Projects
              </h3>
              <span className="text-xs text-slate-400">{client.projects.length} total</span>
            </div>
            {client.projects.length ? (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {client.projects.map((project) => (
                  <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">{project.title}</p>
                      <p className="mt-1 text-xs text-slate-500">Due {formatDate(project.deadline)} <span className="px-1 text-slate-300">·</span> {formatCurrency(project.budget)}</p>
                    </div>
                    <Badge status={project.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-200 px-4 py-5 text-center text-sm text-slate-500">No projects linked to this client yet.</p>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ReceiptText aria-hidden="true" className="h-4 w-4 text-slate-400" />
                Invoices
              </h3>
              <span className="text-xs text-slate-400">{client.invoices.length} total</span>
            </div>
            {client.invoices.length ? (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {client.invoices.map((invoice) => (
                  <li key={invoice.id} className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">{invoice.invoiceNumber}</p>
                      <p className="mt-1 text-xs text-slate-500">Issued {formatDate(invoice.issueDate)} <span className="px-1 text-slate-300">·</span> Due {formatDate(invoice.dueDate)}</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold text-slate-700">{formatCurrency(calculateInvoiceTotal(invoice))}</span>
                      <Badge status={invoice.status} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-200 px-4 py-5 text-center text-sm text-slate-500">No invoices linked to this client yet.</p>
            )}
          </section>
        </div>
      ) : (
        <p className="text-sm text-slate-500">This client is no longer available.</p>
      )}
    </Modal>
  )
}

export default ClientDetailsModal
