import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { useServiceData } from '../../utils/useServiceData.js'

const projectStatuses = [
  { value: 'planning', label: 'Planning' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'completed', label: 'Completed' },
]

const fieldClass = 'mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'

function ProjectFormModal({ open, onClose, project, onSubmit }) {
  const clients = useServiceData(getClients)
  const [values, setValues] = useState(() => ({
    clientId: project?.clientId ?? '',
    title: project?.title ?? '',
    budget: project?.budget == null ? '' : String(project.budget),
    deadline: project?.deadline ?? '',
    status: project?.status ?? 'planning',
  }))
  const [errors, setErrors] = useState({})
  const [submissionError, setSubmissionError] = useState('')
  const [saving, setSaving] = useState(false)

  function changeField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setSubmissionError('')
  }

  function validate() {
    const nextErrors = {}
    if (!values.clientId || !clients.some((client) => client.id === values.clientId)) nextErrors.clientId = 'Choose a client for this project.'
    if (!values.title.trim()) nextErrors.title = 'Enter a project title.'
    if (!values.budget.trim() || !Number.isFinite(Number(values.budget)) || Number(values.budget) < 0) nextErrors.budget = 'Enter a valid budget of zero or more.'
    if (!values.deadline) nextErrors.deadline = 'Choose a project deadline.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!validate()) return

    setSaving(true)
    setSubmissionError('')
    try {
      const saved = await onSubmit({
        ...values,
        title: values.title.trim(),
        budget: Number(values.budget),
      })
      if (saved) onClose()
      else setSubmissionError('The project could not be saved. Check local storage and try again.')
    } catch {
      setSubmissionError('The project could not be saved. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  function fieldError(name) {
    return errors[name] ? <p id={`${name}-error`} className="mt-1.5 text-xs font-medium text-rose-600">{errors[name]}</p> : null
  }

  return (
    <Modal open={open} onClose={onClose} title={project ? 'Edit project' : 'Add project'} footer={(
      <>
        <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
        <Button type="submit" form="project-form" disabled={saving || clients.length === 0}>{saving ? 'Saving…' : project ? 'Save changes' : 'Create project'}</Button>
      </>
    )}>
      <form id="project-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
        {clients.length === 0 && <p className="rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800">Add a client before creating a project.</p>}

        <label className="block text-sm font-medium text-slate-700">
          Client <span className="text-rose-600">*</span>
          <select name="clientId" value={values.clientId} onChange={changeField} required aria-invalid={Boolean(errors.clientId)} aria-describedby={errors.clientId ? 'clientId-error' : undefined} className={fieldClass}>
            <option value="">Select a client</option>
            {clients.map((client) => <option key={client.id} value={client.id}>{client.company}</option>)}
          </select>
          {fieldError('clientId')}
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Project title <span className="text-rose-600">*</span>
          <input name="title" value={values.title} onChange={changeField} required aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'title-error' : undefined} className={fieldClass} placeholder="e.g. Brand refresh" />
          {fieldError('title')}
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Budget <span className="text-rose-600">*</span>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">$</span>
              <input type="number" name="budget" min="0" step="0.01" value={values.budget} onChange={changeField} required aria-invalid={Boolean(errors.budget)} aria-describedby={errors.budget ? 'budget-error' : undefined} className={`${fieldClass} mt-0 pl-7`} placeholder="0.00" />
            </div>
            {fieldError('budget')}
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Deadline <span className="text-rose-600">*</span>
            <input type="date" name="deadline" value={values.deadline} onChange={changeField} required aria-invalid={Boolean(errors.deadline)} aria-describedby={errors.deadline ? 'deadline-error' : undefined} className={fieldClass} />
            {fieldError('deadline')}
          </label>
        </div>

        <label className="block text-sm font-medium text-slate-700">
          Status
          <select name="status" value={values.status} onChange={changeField} className={fieldClass}>
            {projectStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
          </select>
        </label>

        {submissionError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{submissionError}</p>}
      </form>
    </Modal>
  )
}

export default ProjectFormModal
