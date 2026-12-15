import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Building2, Eye, FileText, Mail, Pencil, Phone, Plus, Search, Trash2, Users, X } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Modal from '../../components/ui/Modal.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { create, getAll, remove, update } from '../../services/clientsService.js'
import { getAll as getProjects } from '../../services/projectsService.js'
import { getAll as getInvoices } from '../../services/invoicesService.js'
import { useServiceData } from '../../utils/useServiceData.js'
import ClientDetailsModal from './ClientDetailsModal.jsx'
import ClientFormModal from './ClientFormModal.jsx'

const statusFilters = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
]

function ClientsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const clients = useServiceData(getAll)
  const projects = useServiceData(getProjects)
  const invoices = useServiceData(getInvoices)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editingClient, setEditingClient] = useState(null)
  const [detailsClientId, setDetailsClientId] = useState(null)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  const [actionError, setActionError] = useState('')
  const selectedClientId = searchParams.get('selected')

  // Deep links from Global Search open a client only after the service data is available.
  useEffect(() => {
    if (selectedClientId && clients.some((client) => client.id === selectedClientId)) {
      setDetailsClientId(selectedClientId)
    }
  }, [clients, selectedClientId])

  const activeCount = clients.filter((client) => client.status === 'active').length
  const inactiveCount = clients.length - activeCount
  const normalizedSearch = search.trim().toLowerCase()

  const filteredClients = useMemo(() => clients.filter((client) => {
    const matchesSearch = !normalizedSearch || [client.name, client.company, client.email]
      .some((value) => value?.toLowerCase().includes(normalizedSearch))
    return matchesSearch && (statusFilter === 'all' || client.status === statusFilter)
  }), [clients, normalizedSearch, statusFilter])

  const projectCounts = new Map()
  projects.forEach((project) => projectCounts.set(project.clientId, (projectCounts.get(project.clientId) ?? 0) + 1))
  const invoiceCounts = new Map()
  invoices.forEach((invoice) => invoiceCounts.set(invoice.clientId, (invoiceCounts.get(invoice.clientId) ?? 0) + 1))

  // Service change events refresh these subscribed records, keeping metrics and filters in sync after CRUD.
  function openCreateForm() {
    setEditingClient(null)
    setFormOpen(true)
    setActionError('')
  }

  function openEditForm(client) {
    setEditingClient(client)
    setFormOpen(true)
    setActionError('')
  }

  function closeForm() {
    setFormOpen(false)
    setEditingClient(null)
  }

  function saveClient(values) {
    const saved = editingClient ? update(editingClient.id, values) : create(values)
    if (saved) closeForm()
    return saved
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
  }

  function closeDetails() {
    setDetailsClientId(null)
    if (searchParams.has('selected')) {
      const nextSearchParams = new URLSearchParams(searchParams)
      nextSearchParams.delete('selected')
      setSearchParams(nextSearchParams, { replace: true })
    }
  }

  function confirmDelete() {
    const removed = remove(pendingDeleteId)
    if (removed) {
      setPendingDeleteId(null)
      setActionError('')
      if (detailsClientId === pendingDeleteId) setDetailsClientId(null)
    } else {
      setActionError('This client could not be deleted. Refresh the page and try again.')
    }
  }

  const pendingClient = clients.find((client) => client.id === pendingDeleteId)
  const pendingProjectCount = projects.filter((project) => project.clientId === pendingDeleteId).length
  const pendingInvoiceCount = invoices.filter((invoice) => invoice.clientId === pendingDeleteId).length

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">Relationships</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Clients</h2>
          <p className="mt-2 text-sm text-slate-500">Keep your client relationships and contact details in one place.</p>
        </div>
        <Button icon={Plus} onClick={openCreateForm}>Add Client</Button>
      </div>

      <section aria-label="Client metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total clients" value={clients.length} icon={Users} subtitle="Across your workspace" />
        <StatCard title="Active clients" value={activeCount} icon={Building2} subtitle="Currently working with your agency" />
        <StatCard title="Inactive clients" value={inactiveCount} icon={Building2} subtitle="Past or paused relationships" />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/2.5">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">All clients</h3>
            <p className="mt-1 text-xs text-slate-500">{filteredClients.length} {filteredClients.length === 1 ? 'client' : 'clients'} shown</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex h-10 min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-slate-400 sm:w-72">
              <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
              <input aria-label="Search clients" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, company, email" className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400" />
              {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X aria-hidden="true" className="h-3.5 w-3.5" /></button>}
            </label>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label="Filter clients by status">
              {statusFilters.map((filter) => (
                <button key={filter.value} type="button" aria-pressed={statusFilter === filter.value} onClick={() => setStatusFilter(filter.value)} className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${statusFilter === filter.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {actionError && <p role="alert" className="mx-5 mt-4 rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{actionError}</p>}

        {clients.length === 0 ? (
          <EmptyState icon={Building2} title="No clients yet" description="Add your first client to keep contact details and project relationships together." actionLabel="Add Client" onAction={openCreateForm} />
        ) : filteredClients.length === 0 ? (
          <EmptyState icon={Search} title="No matching clients" description="Try another search or adjust the status filter." actionLabel="Clear filters" onAction={clearFilters} />
        ) : (
          <>
            <div className="divide-y divide-slate-100 lg:hidden">
              {filteredClients.map((client) => (
                <article key={client.id} className="space-y-4 px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ClientMonogram company={client.company} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{client.company}</p>
                        <p className="mt-0.5 truncate text-sm text-slate-500">{client.name}</p>
                      </div>
                    </div>
                    <Badge status={client.status} />
                  </div>
                  <div className="space-y-2 text-sm text-slate-500">
                    <span className="flex items-center gap-2 truncate"><Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />{client.email}</span>
                    {client.phone && <span className="flex items-center gap-2"><Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />{client.phone}</span>}
                    <span className="flex items-center gap-2"><FileText aria-hidden="true" className="h-4 w-4 text-slate-400" />{projectCounts.get(client.id) ?? 0} projects <span className="text-slate-300">·</span> {invoiceCounts.get(client.id) ?? 0} invoices</span>
                  </div>
                  <ClientActions client={client} onView={() => setDetailsClientId(client.id)} onEdit={() => openEditForm(client)} onDelete={() => setPendingDeleteId(client.id)} />
                </article>
              ))}
            </div>

            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-212.5 text-left text-sm">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Client</th>
                    <th className="px-5 py-3">Contact</th>
                    <th className="px-5 py-3">Relationships</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredClients.map((client) => (
                    <tr key={client.id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <ClientMonogram company={client.company} />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800">{client.company}</p>
                            <p className="mt-0.5 text-xs text-slate-500">{client.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="max-w-56 truncate text-slate-700">{client.email}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{client.phone || 'No phone number'}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{projectCounts.get(client.id) ?? 0} projects <span className="px-1 text-slate-300">·</span> {invoiceCounts.get(client.id) ?? 0} invoices</td>
                      <td className="px-5 py-4"><Badge status={client.status} /></td>
                      <td className="px-5 py-4"><ClientActions client={client} onView={() => setDetailsClientId(client.id)} onEdit={() => openEditForm(client)} onDelete={() => setPendingDeleteId(client.id)} alignRight /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {formOpen && <ClientFormModal key={editingClient?.id ?? 'new-client'} open={formOpen} client={editingClient} onClose={closeForm} onSubmit={saveClient} />}
      {detailsClientId && <ClientDetailsModal clientId={detailsClientId} onClose={closeDetails} />}

      <Modal open={Boolean(pendingDeleteId)} onClose={() => setPendingDeleteId(null)} title="Delete client?" footer={(
        <>
          <Button variant="secondary" onClick={() => setPendingDeleteId(null)}>Cancel</Button>
          <Button variant="danger" icon={Trash2} onClick={confirmDelete}>Delete client</Button>
        </>
      )}>
        <div className="space-y-3 text-sm leading-6 text-slate-600">
          <p>Delete <span className="font-semibold text-slate-900">{pendingClient?.company ?? 'this client'}</span>? This removes the client record from your workspace.</p>
          {(pendingProjectCount > 0 || pendingInvoiceCount > 0) && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-amber-800">
              This client has {pendingProjectCount} linked {pendingProjectCount === 1 ? 'project' : 'projects'} and {pendingInvoiceCount} linked {pendingInvoiceCount === 1 ? 'invoice' : 'invoices'}. Those records will remain, but will no longer have this client association.
            </p>
          )}
          <p className="text-xs text-slate-500">This action cannot be undone.</p>
        </div>
      </Modal>
    </div>
  )
}

function ClientMonogram({ company = '' }) {
  const initials = company.split(/\s+/).filter(Boolean).map((word) => word[0]).slice(0, 2).join('')
  return <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xs font-bold text-indigo-700">{initials || 'CL'}</div>
}

function ClientActions({ client, onView, onEdit, onDelete, alignRight = false }) {
  return (
    <div className={`flex items-center gap-1 ${alignRight ? 'justify-end' : ''}`}>
      <Button variant="ghost" size="sm" icon={Eye} aria-label={`View ${client.company}`} title="View client" onClick={onView} className="px-2" />
      <Button variant="ghost" size="sm" icon={Pencil} aria-label={`Edit ${client.company}`} title="Edit client" onClick={onEdit} className="px-2" />
      <Button variant="ghost" size="sm" icon={Trash2} aria-label={`Delete ${client.company}`} title="Delete client" onClick={onDelete} className="px-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700" />
    </div>
  )
}

export default ClientsPage
