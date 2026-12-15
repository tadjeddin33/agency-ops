import { useState } from 'react'
import { CalendarDays, CheckCircle2, Printer } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { getAll as getProjects } from '../../services/projectsService.js'
import { getAll, markAsPaid } from '../../services/invoicesService.js'
import { formatDate, formatInvoiceAmount } from '../../utils/formatters.js'
import { useServiceData } from '../../utils/useServiceData.js'

function InvoiceDetailsModal({ invoiceId, onClose }) {
  const invoices = useServiceData(getAll)
  const clients = useServiceData(getClients)
  const projects = useServiceData(getProjects)
  const invoice = invoices.find((item) => item.id === invoiceId)
  const [error, setError] = useState('')
  const client = clients.find((item) => item.id === invoice?.clientId)
  const project = projects.find((item) => item.id === invoice?.projectId)

  function handleMarkAsPaid() {
    const updated = markAsPaid(invoiceId)
    if (!updated) setError('The invoice could not be updated. Try again.')
    else setError('')
  }

  function handlePrint() {
    window.print()
  }

  return (
    <Modal open={Boolean(invoiceId)} onClose={onClose} title={invoice?.invoiceNumber ?? 'Invoice details'} printable footer={(
      <>
        {invoice && invoice.status !== 'paid' && <Button icon={CheckCircle2} onClick={handleMarkAsPaid}>Mark as Paid</Button>}
        <Button variant="secondary" icon={Printer} onClick={handlePrint}>Print</Button>
        <Button variant="ghost" onClick={onClose}>Close</Button>
      </>
    )}>
      {invoice ? (
        <article data-print-invoice className="space-y-6">
          <div data-print-only className="mb-2 items-start justify-between border-b border-slate-200 pb-5">
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-950">AgencyOps</p>
              <p className="mt-1 text-sm text-slate-500">Agency &amp; Freelancer Operations</p>
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Invoice</p>
          </div>
          <header className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Invoice</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">{invoice.invoiceNumber}</h2>
            </div>
            <Badge status={invoice.status} className="w-fit" />
          </header>

          <section className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Bill to</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">{client?.company ?? 'Unknown Client'}</p>
              {client?.name && <p className="mt-1 text-sm text-slate-600">{client.name}</p>}
              {client?.email && <p className="mt-1 break-all text-sm text-slate-600">{client.email}</p>}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Project</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">{invoice.projectId ? project?.title ?? 'Unknown Project' : 'No project linked'}</p>
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-600">
              <CalendarDays aria-hidden="true" className="h-4 w-4 text-slate-400" />
              <span>Issued <strong className="font-semibold text-slate-800">{formatDate(invoice.issueDate)}</strong></span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-600">
              <CalendarDays aria-hidden="true" className="h-4 w-4 text-slate-400" />
              <span>Due <strong className="font-semibold text-slate-800">{formatDate(invoice.dueDate)}</strong></span>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200">
            <div className="flex items-center justify-between gap-4 px-4 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Invoice total</p>
              </div>
              <p className="shrink-0 text-xl font-semibold tracking-tight text-slate-950">{formatInvoiceAmount(invoice.amount)}</p>
            </div>
          </section>

          {invoice.notes && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Notes</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{invoice.notes}</p>
            </section>
          )}

          {error && <p data-print-hidden role="alert" className="rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{error}</p>}
        </article>
      ) : (
        <p className="text-sm text-slate-500">This invoice is no longer available.</p>
      )}
    </Modal>
  )
}

export default InvoiceDetailsModal
