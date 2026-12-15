import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, CircleDollarSign, Clock3, FolderKanban, ListTodo, Pencil, Plus, Search, Trash2, Users, X } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Modal from '../../components/ui/Modal.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { create, getAll, remove, update, calculateProgress } from '../../services/projectsService.js'
import { getAll as getInvoices } from '../../services/invoicesService.js'
import { formatCurrency, formatDate } from '../../utils/formatters.js'
import { useServiceData } from '../../utils/useServiceData.js'
import ProjectDetailsModal from './ProjectDetailsModal.jsx'
import ProjectFormModal from './ProjectFormModal.jsx'

const statusFilters = [
  { value: 'all', label: 'All' },
  { value: 'planning', label: 'Planning' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'completed', label: 'Completed' },
]

const currentDate = new Date()
const today = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`

function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const projects = useServiceData(getAll)
  const clients = useServiceData(getClients)
  const invoices = useServiceData(getInvoices)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [clientFilter, setClientFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [detailsProjectId, setDetailsProjectId] = useState(null)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  const [actionError, setActionError] = useState('')
  const selectedProjectId = searchParams.get('selected')

  // Deep links from Global Search open a project only after the service data is available.
  useEffect(() => {
    if (selectedProjectId && projects.some((project) => project.id === selectedProjectId)) {
      setDetailsProjectId(selectedProjectId)
    }
  }, [projects, selectedProjectId])

  const inProgressCount = projects.filter((project) => project.status === 'in_progress').length
  const completedCount = projects.filter((project) => project.status === 'completed').length
  const portfolioValue = projects.reduce((total, project) => total + (Number(project.budget) || 0), 0)
  const normalizedSearch = search.trim().toLowerCase()
  const filteredProjects = useMemo(() => projects.filter((project) => {
    const matchesTitle = !normalizedSearch || project.title?.toLowerCase().includes(normalizedSearch)
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter
    const matchesClient = clientFilter === 'all' || project.clientId === clientFilter
    return matchesTitle && matchesStatus && matchesClient
  }), [projects, normalizedSearch, statusFilter, clientFilter])
  const clientNames = Object.fromEntries(clients.map((client) => [client.id, client.company]))

  // Mutations go through project services; their change events refresh these subscribed records and derived metrics.
  function openCreateForm() {
    setEditingProject(null)
    setFormOpen(true)
    setActionError('')
  }

  function openEditForm(project) {
    setEditingProject(project)
    setFormOpen(true)
    setActionError('')
  }

  function closeForm() {
    setFormOpen(false)
    setEditingProject(null)
  }

  function saveProject(values) {
    const saved = editingProject ? update(editingProject.id, values) : create(values)
    if (saved) closeForm()
    return saved
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
    setClientFilter('all')
  }

  function closeDetails() {
    setDetailsProjectId(null)
    if (searchParams.has('selected')) {
      const nextSearchParams = new URLSearchParams(searchParams)
      nextSearchParams.delete('selected')
      setSearchParams(nextSearchParams, { replace: true })
    }
  }

  function confirmDelete() {
    const deleted = remove(pendingDeleteId)
    if (deleted) {
      setPendingDeleteId(null)
      setActionError('')
      if (detailsProjectId === pendingDeleteId) setDetailsProjectId(null)
    } else {
      setActionError('This project could not be deleted. Refresh the page and try again.')
    }
  }

  const pendingProject = projects.find((project) => project.id === pendingDeleteId)
  const linkedInvoiceCount = invoices.filter((invoice) => invoice.projectId === pendingDeleteId).length

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">Delivery</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Projects</h2>
          <p className="mt-2 text-sm text-slate-500">Track active work, deadlines, and project budgets.</p>
        </div>
        <Button icon={Plus} onClick={openCreateForm}>Add Project</Button>
      </div>

      <section aria-label="Project metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total projects" value={projects.length} icon={FolderKanban} subtitle="All project records" />
        <StatCard title="In progress" value={inProgressCount} icon={Clock3} subtitle="Projects in active delivery" />
        <StatCard title="Completed" value={completedCount} icon={CheckCircle2} subtitle="Finished projects" />
        <StatCard title="Total budget" value={formatCurrency(portfolioValue)} icon={CircleDollarSign} subtitle="Combined project budgets" />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/2.5">
        <div className="space-y-4 border-b border-slate-100 px-5 py-4">
          <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Project overview</h3>
              <p className="mt-1 text-xs text-slate-500">{filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'} shown</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="flex h-10 min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-slate-400 sm:w-64">
                <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
                <input type="search" aria-label="Search projects by title" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search project titles" className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400" />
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

          <div className="flex gap-1 overflow-x-auto pb-0.5" role="group" aria-label="Filter projects by status">
            {statusFilters.map((filter) => (
              <button key={filter.value} type="button" aria-pressed={statusFilter === filter.value} onClick={() => setStatusFilter(filter.value)} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${statusFilter === filter.value ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {actionError && <p role="alert" className="mx-5 mt-4 rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{actionError}</p>}

        {projects.length === 0 ? (
          <EmptyState icon={FolderKanban} title="No projects yet" description="Create a project to organize client work, deadlines, and tasks." actionLabel="Add Project" onAction={openCreateForm} />
        ) : filteredProjects.length === 0 ? (
          <EmptyState icon={Search} title="No matching projects" description="Try another title, client, or status filter." actionLabel="Clear filters" onAction={clearFilters} />
        ) : (
          <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => {
              const tasks = project.tasks ?? []
              const completedTasks = tasks.filter((task) => task.status === 'done').length
              const progress = calculateProgress(tasks)
              const overdue = project.status !== 'completed' && Boolean(project.deadline) && project.deadline < today
              const clientName = clientNames[project.clientId] ?? 'Unknown Client'

              return (
                <article key={project.id} className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/2.5 transition-shadow hover:shadow-md hover:shadow-slate-900/5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="wrap-break-word text-sm font-semibold leading-5 text-slate-900">{project.title}</h4>
                      <p className="mt-1.5 truncate text-sm text-slate-500">{clientName}</p>
                    </div>
                    <Badge status={project.status} />
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Budget</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">{formatCurrency(project.budget)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Deadline</p>
                      <p className={`mt-1 inline-flex items-center gap-1 text-sm font-medium ${overdue ? 'text-rose-600' : 'text-slate-700'}`}>
                        {overdue && <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />}
                        {overdue ? 'Overdue · ' : ''}{formatDate(project.deadline)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-medium text-slate-600">Task progress</span>
                      <span className="text-slate-500">{progress}% <span className="px-0.5 text-slate-300">·</span> {completedTasks}/{tasks.length} done</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-indigo-500 transition-[width]" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4 mt-5">
                    <Button variant="secondary" size="sm" icon={ListTodo} onClick={() => setDetailsProjectId(project.id)}>Tasks / View</Button>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" icon={Pencil} aria-label={`Edit ${project.title}`} title="Edit project" onClick={() => openEditForm(project)} className="px-2" />
                      <Button variant="ghost" size="sm" icon={Trash2} aria-label={`Delete ${project.title}`} title="Delete project" onClick={() => setPendingDeleteId(project.id)} className="px-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700" />
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {formOpen && <ProjectFormModal key={editingProject?.id ?? 'new-project'} open={formOpen} project={editingProject} onClose={closeForm} onSubmit={saveProject} />}
      {detailsProjectId && <ProjectDetailsModal projectId={detailsProjectId} onClose={closeDetails} />}

      <Modal open={Boolean(pendingDeleteId)} onClose={() => setPendingDeleteId(null)} title="Delete project?" footer={(
        <>
          <Button variant="secondary" onClick={() => setPendingDeleteId(null)}>Cancel</Button>
          <Button variant="danger" icon={Trash2} onClick={confirmDelete}>Delete project</Button>
        </>
      )}>
        <div className="space-y-3 text-sm leading-6 text-slate-600">
          <p>Delete <span className="font-semibold text-slate-900">{pendingProject?.title ?? 'this project'}</span>? This removes the project and its task list.</p>
          {linkedInvoiceCount > 0 && <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-amber-800">{linkedInvoiceCount} linked {linkedInvoiceCount === 1 ? 'invoice will' : 'invoices will'} remain in your workspace, but will no longer have this project association.</p>}
          {actionError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2.5 text-rose-700">{actionError}</p>}
          <p className="text-xs text-slate-500">This action cannot be undone.</p>
        </div>
      </Modal>
    </div>
  )
}

export default ProjectsPage
