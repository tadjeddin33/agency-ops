import { CalendarDays, FolderKanban } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { getAll } from '../../services/projectsService.js'
import { formatCurrency, formatDate } from '../../utils/formatters.js'
import { useServiceData } from '../../utils/useServiceData.js'

function ProjectsPage() {
  const projects = useServiceData(getAll)
  const clients = useServiceData(getClients)
  const clientNames = Object.fromEntries(clients.map((client) => [client.id, client.company]))
  const activeCount = projects.filter((project) => project.status !== 'completed').length
  const portfolioValue = projects.reduce((total, project) => total + (Number(project.budget) || 0), 0)

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-indigo-600">Delivery</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Projects</h2>
        <p className="mt-2 text-sm text-slate-500">Track active work, deadlines, and project budgets.</p>
      </div>

      <section aria-label="Project metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total projects" value={projects.length} icon={FolderKanban} subtitle="All project records" />
        <StatCard title="In progress" value={activeCount} icon={CalendarDays} subtitle="Planning, delivery, or review" />
        <StatCard title="Portfolio budget" value={formatCurrency(portfolioValue)} icon={FolderKanban} subtitle="Combined project budgets" />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.025]">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">Project overview</h3>
          <p className="mt-1 text-xs text-slate-500">Projects and task progress loaded from the local workspace service</p>
        </div>
        {projects.length ? (
          <div className="divide-y divide-slate-100">
            {projects.map((project) => {
              const tasks = project.tasks ?? []
              const completedTasks = tasks.filter((task) => task.status === 'done').length
              const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0

              return (
                <article key={project.id} className="grid gap-4 px-5 py-5 md:grid-cols-[minmax(0,1.6fr)_minmax(150px,1fr)_auto] md:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-900">{project.title}</h4>
                      <Badge status={project.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{clientNames[project.clientId] ?? 'Unknown client'}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-indigo-500" style={{ width: `${progress}%` }} />
                      </div>
                      <span className="shrink-0 text-xs text-slate-500">{completedTasks}/{tasks.length} tasks</span>
                    </div>
                  </div>
                  <div className="text-sm">
                    <p className="text-xs text-slate-400">Budget</p>
                    <p className="mt-1 font-semibold text-slate-800">{formatCurrency(project.budget)}</p>
                  </div>
                  <div className="text-sm md:text-right">
                    <p className="text-xs text-slate-400">Deadline</p>
                    <p className="mt-1 font-medium text-slate-700">{formatDate(project.deadline)}</p>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <EmptyState icon={FolderKanban} title="No projects yet" description="Your project list is empty. Reset the demo data to load sample agency work." />
        )}
      </section>
    </div>
  )
}

export default ProjectsPage
