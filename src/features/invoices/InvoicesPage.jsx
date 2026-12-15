import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, CircleDollarSign, Eye, Pencil, Plus, ReceiptText, Search, Trash2, Users, X } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Modal from '../../components/ui/Modal.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { create, getAll, getInvoicesSummary, markAsPaid, remove, update } from '../../services/invoicesService.js'
import { getAll as getProjects } from '../../services/projectsService.js'
import { formatDate, formatInvoiceAmount } from '../../utils/formatters.js'
import { useServiceData } from '../../utils/useServiceData.js'
import InvoiceDetailsModal from './InvoiceDetailsModal.jsx'
import InvoiceFormModal from './InvoiceFormModal.jsx'

const statusFilters = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'sent', label: 'Sent' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
]

function InvoicesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const invoices = useServiceData(getAll)
  const clients = useServiceData(getClients)
  const projects = useServiceData(getProjects)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [clientFilter, setClientFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState(null)
  const [detailsInvoiceId, setDetailsInvoiceId] = useState(null)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  const [actionError, setActionError] = useState('')
  const selectedInvoiceId = searchParams.get('selected')

  // Deep links from Global Search open an invoice only after the service data is available.
  useEffect(() => {
    if (selectedInvoiceId && invoices.some((invoice) => invoice.id === selectedInvoiceId)) {
      setDetailsInvoiceId(selectedInvoiceId)
    }
  }, [invoices, selectedInvoiceId])

  const summary = getInvoicesSummary(invoices)
  const clientNames = Object.fromEntries(clients.map((client) => [client.id, client.company]))
  const projectNames = Object.fromEntries(projects.map((project) => [project.id, project.title]))
  const normalizedSearch = search.trim().toLowerCase()

  const filteredInvoices = useMemo(() => invoices.filter((invoice) => {
    const projectTitle = projectNames[invoice.projectId] ?? ''
    const matchesSearch = !normalizedSearch || [invoice.invoiceNumber, invoice.notes, projectTitle]
      .some((value) => value?.toLowerCase().includes(normalizedSearch))
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    const matchesClient = clientFilter === 'all' || invoice.clientId === clientFilter
    return matchesSearch && matchesStatus && matchesClient
  }), [invoices, projectNames, normalizedSearch, statusFilter, clientFilter])

  // Service events refresh invoices, so summary cards, filters, and quick payment actions stay aligned.
  function openCreateForm() {
    setEditingInvoice(null)
    setFormOpen(true)
    setActionError('')
  }

  function openEditForm(invoice) {
    setEditingInvoice(invoice)
    setFormOpen(true)
    setActionError('')
  }

  function closeForm() {
    setFormOpen(false)
    setEditingInvoice(null)
  }

  function saveInvoice(values) {
    const saved = editingInvoice ? update(editingInvoice.id, values) : create(values)
    if (saved) closeForm()
    return saved
  }

  function setPaid(invoiceId) {
    const updatedInvoice = markAsPaid(invoiceId)
    setActionError(updatedInvoice ? '' : 'The invoice status could not be updated. Try again.')
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
    setClientFilter('all')
  }

  function closeDetails() {
    setDetailsInvoiceId(null)
    if (searchParams.has('selected')) {
      const nextSearchParams = new URLSearchParams(searchParams)
      nextSearchParams.delete('selected')
      setSearchParams(nextSearchParams, { replace: true })
    }
  }

  function confirmDelete() {
    if (remove(pendingDeleteId)) {
      setPendingDeleteId(null)
      setActionError('')
      if (detailsInvoiceId === pendingDeleteId) setDetailsInvoiceId(null)
    } else {
      setActionError('This invoice could not be deleted. Refresh the page and try again.')
    }
  }

  const pendingInvoice = invoices.find((invoice) => invoice.id === pendingDeleteId)

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">Finance</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Invoices</h2>
          <p className="mt-2 text-sm text-slate-500">Keep billing status, due dates, and payments easy to follow.</p>
        </div>
        <Button icon={Plus} onClick={openCreateForm}>Add Invoice</Button>
      </div>

      <section aria-label="Invoice summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total billed" value={formatInvoiceAmount(summary.totalAmount)} icon={ReceiptText} subtitle={`${summary.count} invoices in register`} />
        <StatCard title="Paid" value={formatInvoiceAmount(summary.paidAmount)} icon={CheckCircle2} subtitle="Payments received" />
        <StatCard title="Pending" value={formatInvoiceAmount(summary.pendingAmount)} icon={CircleDollarSign} subtitle="Sent invoices awaiting payment" />
        <StatCard title="Overdue" value={formatInvoiceAmount(summary.overdueAmount)} icon={CircleDollarSign} subtitle="Past due invoices" />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.025]">
        <div className="space-y-4 border-b border-slate-100 px-5 py-4">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Invoice register</h3>
              <p className="mt-1 text-xs text-slate-500">{filteredInvoices.length} {filteredInvoices.length === 1 ? 'invoice' : 'invoices'} shown</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="flex h-10 min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-slate-400 sm:w-72">
                <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
                <input type="search" aria-label="Search invoice number, project, or notes" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search number, project, notes" className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400" />
                {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X aria-hidden="true" className="h-3.5 w-3.5" /></button>}
              </label>
              <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-500">
                <Users aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="sr-only">Filter by client</span>
                <select aria-label="Filter by client" value={clientFilter} onChange={(event) => setClientFilter(event.target.value)} className="min-w-0 bg-transparent text-sm text-slate-700 outline-none">
                  <option value="all">All clients</option>
                  {clients.map((client) => <option key={client.id} value={client.id}>{client.company}</option>)}
                </select>
              </label>
            </div>
          </div>

          <div className="flex gap-1 overflow-x-auto pb-0.5" role="group" aria-label="Filter invoices by status">
            {statusFilters.map((filter) => (
              <button key={filter.value} type="button" aria-pressed={statusFilter === filter.value} onClick={() => setStatusFilter(filter.value)} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${statusFilter === filter.value ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {actionError && <p role="alert" className="mx-5 mt-4 rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{actionError}</p>}

        {invoices.length === 0 ? (
          <EmptyState icon={ReceiptText} title="No invoices yet" description="Create an invoice to track client billing and payment status." actionLabel="Add Invoice" onAction={openCreateForm} />
        ) : filteredInvoices.length === 0 ? (
          <EmptyState icon={Search} title="No matching invoices" description="Try another search, client, or status filter." actionLabel="Clear filters" onAction={clearFilters} />
        ) : (
          <>
            <div className="divide-y divide-slate-100 md:hidden">
              {filteredInvoices.map((invoice) => (
                <article key={invoice.id} className="space-y-4 px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{invoice.invoiceNumber}</p>
                      <p className="mt-1 truncate text-sm text-slate-500">{clientNames[invoice.clientId] ?? 'Unknown Client'}</p>
                    </div>
                    <Badge status={invoice.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Project</p>
                      <p className="mt-1 truncate text-slate-700">{invoice.projectId ? projectNames[invoice.projectId] ?? 'Unknown Project' : '—'}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Due date</p>
                      <p className="mt-1 text-slate-700">{formatDate(invoice.dueDate)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Amount</p>
                      <p className="mt-1 font-semibold text-slate-900">{formatInvoiceAmount(invoice.amount)}</p>
                    </div>
                    {invoice.notes && <p className="col-span-2 line-clamp-2 text-xs leading-5 text-slate-500">{invoice.notes}</p>}
                  </div>
                  <InvoiceActions invoice={invoice} onView={() => setDetailsInvoiceId(invoice.id)} onEdit={() => openEditForm(invoice)} onDelete={() => setPendingDeleteId(invoice.id)} onMarkPaid={() => setPaid(invoice.id)} />
                </article>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full table-fixed text-left text-sm">
                <colgroup>
                  <col />
                  <col />
                  <col className="w-24" />
                  <col className="w-20" />
                  <col className="w-[148px] lg:w-[210px] xl:w-[232px]" />
                </colgroup>
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-3 py-3">Invoice</th>
                    <th className="px-3 py-3">Project &amp; Due</th>
                    <th className="px-3 py-3 text-right">Amount</th>
                    <th className="px-3 py-3">Status</th>
                      <th className="sticky right-0 z-10 whitespace-nowrap bg-slate-50 px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td className="px-3 py-3">
                        <p className="truncate font-medium text-slate-800">{invoice.invoiceNumber}</p>
                        <p className="mt-0.5 max-w-[180px] truncate text-xs text-slate-500">{clientNames[invoice.clientId] ?? 'Unknown Client'}</p>
                      </td>
                      <td className="px-3 py-3">
                        <p className="max-w-[180px] truncate text-slate-700">{invoice.projectId ? projectNames[invoice.projectId] ?? 'Unknown Project' : 'No project'}</p>
                        <p className={`mt-0.5 truncate text-xs ${invoice.status === 'overdue' ? 'font-medium text-rose-600' : 'text-slate-500'}`}>{formatDate(invoice.dueDate)}</p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-slate-800">{formatInvoiceAmount(invoice.amount)}</td>
                      <td className="px-3 py-3"><Badge status={invoice.status} className="whitespace-nowrap" /></td>
                      <td className="sticky right-0 z-10 whitespace-nowrap bg-white px-3 py-3 text-right shadow-[-8px_0_12px_-12px_rgba(15,23,42,0.25)]">
                        <InvoiceActions invoice={invoice} onView={() => setDetailsInvoiceId(invoice.id)} onEdit={() => openEditForm(invoice)} onDelete={() => setPendingDeleteId(invoice.id)} onMarkPaid={() => setPaid(invoice.id)} compact />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {formOpen && <InvoiceFormModal key={editingInvoice?.id ?? 'new-invoice'} open={formOpen} invoice={editingInvoice} onClose={closeForm} onSubmit={saveInvoice} />}
      {detailsInvoiceId && <InvoiceDetailsModal invoiceId={detailsInvoiceId} onClose={closeDetails} />}

      <Modal open={Boolean(pendingDeleteId)} onClose={() => setPendingDeleteId(null)} title="Delete invoice?" footer={(
        <>
          <Button variant="secondary" onClick={() => setPendingDeleteId(null)}>Cancel</Button>
          <Button variant="danger" icon={Trash2} onClick={confirmDelete}>Delete invoice</Button>
        </>
      )}>
        <div className="space-y-3 text-sm leading-6 text-slate-600">
          <p>Delete <span className="font-semibold text-slate-900">{pendingInvoice?.invoiceNumber ?? 'this invoice'}</span> for {pendingInvoice && formatInvoiceAmount(pendingInvoice.amount)}?</p>
          <p className="text-xs text-slate-500">This action cannot be undone.</p>
          {actionError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2.5 text-rose-700">{actionError}</p>}
        </div>
      </Modal>
    </div>
  )
}

function InvoiceActions({ invoice, onView, onEdit, onDelete, onMarkPaid, compact = false }) {
  return (
    <div className={`flex items-center gap-1.5 ${compact ? 'justify-end text-right whitespace-nowrap' : 'justify-between'}`}>
      {invoice.status !== 'paid' && (
        <Button variant="secondary" size="sm" icon={CheckCircle2} aria-label={`Mark ${invoice.invoiceNumber} as paid`} title="Mark Paid" onClick={onMarkPaid} className={compact ? 'px-1 xl:px-2' : 'px-2.5'}>
          <span className={compact ? 'sr-only lg:not-sr-only' : ''}>Mark Paid</span>
        </Button>
      )}
      <div className="flex items-center gap-1.5">
        <Button variant="ghost" size="sm" icon={Eye} aria-label={`View ${invoice.invoiceNumber}`} title="View invoice" onClick={onView} className={compact ? 'px-1 xl:px-2' : 'px-2'} />
        <Button variant="ghost" size="sm" icon={Pencil} aria-label={`Edit ${invoice.invoiceNumber}`} title="Edit invoice" onClick={onEdit} className={compact ? 'px-1 xl:px-2' : 'px-2'} />
        <Button variant="ghost" size="sm" icon={Trash2} aria-label={`Delete ${invoice.invoiceNumber}`} title="Delete invoice" onClick={onDelete} className={`${compact ? 'px-1 xl:px-2' : 'px-2'} text-rose-600 hover:bg-rose-50 hover:text-rose-700`} />
      </div>
    </div>
  )
}

export default InvoicesPage
