import { useState } from 'react'
import { CalendarDays, CircleDollarSign, Plus, Trash2 } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { addTask, calculateProgress, getAll, removeTask, updateTaskStatus } from '../../services/projectsService.js'
import { formatCurrency, formatDate } from '../../utils/formatters.js'
import { useServiceData } from '../../utils/useServiceData.js'

const taskStatusOptions = [
  { value: 'todo', label: 'Todo' },
  { value: 'doing', label: 'Doing' },
  { value: 'done', label: 'Done' },
]

function ProjectDetailsModal({ projectId, onClose }) {
  const projects = useServiceData(getAll)
  const clients = useServiceData(getClients)
  const project = projects.find((item) => item.id === projectId)
  const [taskTitle, setTaskTitle] = useState('')
  const [error, setError] = useState('')
  const tasks = project?.tasks ?? []
  const progress = calculateProgress(tasks)
  const clientName = clients.find((client) => client.id === project?.clientId)?.company ?? 'Unknown Client'

  // Task actions persist through the service; the subscribed project record then recomputes this progress view.
  function handleAddTask(event) {
    event.preventDefault()
    if (!taskTitle.trim()) {
      setError('Enter a task title.')
      return
    }
    const updated = addTask(projectId, taskTitle)
    if (updated) {
      setTaskTitle('')
      setError('')
    } else {
      setError('The task could not be added. Try again.')
    }
  }

  function handleStatusChange(taskId, status) {
    const updated = updateTaskStatus(projectId, taskId, status)
    if (!updated) setError('The task status could not be updated. Try again.')
    else setError('')
  }

  function handleRemoveTask(taskId) {
    const updated = removeTask(projectId, taskId)
    if (!updated) setError('The task could not be removed. Try again.')
    else setError('')
  }

  return (
    <Modal open={Boolean(projectId)} onClose={onClose} title={project?.title ?? 'Project tasks'} footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      {project ? (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">{clientName}</p>
                <p className="mt-1 text-xs text-slate-500">Project summary</p>
              </div>
              <Badge status={project.status} />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2 text-sm text-slate-600"><CircleDollarSign aria-hidden="true" className="h-4 w-4 text-slate-400" />{formatCurrency(project.budget)}</div>
              <div className="flex items-center gap-2 text-sm text-slate-600"><CalendarDays aria-hidden="true" className="h-4 w-4 text-slate-400" />Due {formatDate(project.deadline)}</div>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Task progress</h3>
                <p className="mt-1 text-xs text-slate-500">{tasks.filter((task) => task.status === 'done').length} of {tasks.length} tasks complete</p>
              </div>
              <span className="text-sm font-semibold text-indigo-700">{progress}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-indigo-500 transition-[width]" style={{ width: `${progress}%` }} />
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-900">Tasks</h3>
            <form onSubmit={handleAddTask} className="mt-3 flex gap-2">
              <label className="sr-only" htmlFor="new-project-task">New task title</label>
              <input id="new-project-task" value={taskTitle} onChange={(event) => { setTaskTitle(event.target.value); setError('') }} placeholder="Add a task to this project" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
              <Button type="submit" icon={Plus} aria-label="Add task">Add</Button>
            </form>
            {error && <p role="alert" className="mt-2 text-xs font-medium text-rose-600">{error}</p>}

            {tasks.length ? (
              <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {tasks.map((task) => (
                  <li key={task.id} className="flex flex-col gap-3 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${task.status === 'done' ? 'bg-emerald-500' : task.status === 'doing' ? 'bg-blue-500' : 'bg-slate-300'}`} />
                      <span className={`min-w-0 wrap-break-word text-sm ${task.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{task.title}</span>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <Badge status={task.status} className="hidden sm:inline-flex" />
                      <label className="sr-only" htmlFor={`task-status-${task.id}`}>Status for {task.title}</label>
                      <select id={`task-status-${task.id}`} value={task.status} onChange={(event) => handleStatusChange(task.id, event.target.value)} className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
                        {taskStatusOptions.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                      </select>
                      <Button variant="ghost" size="sm" icon={Trash2} aria-label={`Delete task ${task.title}`} title="Delete task" onClick={() => handleRemoveTask(task.id)} className="px-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">No tasks yet. Add the first task above.</p>
            )}
          </section>
        </div>
      ) : (
        <p className="text-sm text-slate-500">This project is no longer available.</p>
      )}
    </Modal>
  )
}

export default ProjectDetailsModal
