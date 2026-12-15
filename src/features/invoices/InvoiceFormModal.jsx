import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { getAll as getProjects } from '../../services/projectsService.js'
import { useServiceData } from '../../utils/useServiceData.js'

const invoiceStatuses = [
  { value: 'draft', label: 'Draft' },
  { value: 'sent', label: 'Sent' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
]

const fieldClass = 'mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'

function InvoiceFormModal({ open, onClose, invoice, onSubmit }) {
  const clients = useServiceData(getClients)
  const projects = useServiceData(getProjects)
  const [values, setValues] = useState(() => ({
    clientId: invoice?.clientId ?? '',
    projectId: invoice?.projectId ?? '',
    amount: invoice?.amount == null ? '' : String(invoice.amount),
    issueDate: invoice?.issueDate ?? '',
    dueDate: invoice?.dueDate ?? '',
    status: invoice?.status ?? 'draft',
    notes: invoice?.notes ?? '',
  }))
  const [errors, setErrors] = useState({})
  const [submissionError, setSubmissionError] = useState('')
  const [saving, setSaving] = useState(false)
  const availableProjects = projects.filter((project) => !values.clientId || project.clientId === values.clientId)

  function changeField(event) {
    const { name, value } = event.target
    setValues((current) => {
      if (name === 'clientId') {
        const currentProject = projects.find((project) => project.id === current.projectId)
        return {
          ...current,
          clientId: value,
          projectId: current.projectId && currentProject?.clientId !== value ? '' : current.projectId,
        }
      }

      if (name === 'projectId' && value) {
        const project = projects.find((item) => item.id === value)
        const previousProject = projects.find((item) => item.id === current.projectId)
        const amountIsEmpty = !current.amount.trim()
        const amountMatchesPreviousBudget = previousProject
          && Number.isFinite(Number(current.amount))
          && Number(current.amount) === Number(previousProject.budget)
        return {
          ...current,
          projectId: value,
          clientId: current.clientId || project?.clientId || '',
          // Keep manual pricing intact; only replace an empty or still-auto-filled amount.
          amount: project && (amountIsEmpty || amountMatchesPreviousBudget) ? String(project.budget ?? '') : current.amount,
        }
      }

      return { ...current, [name]: value }
    })
    setErrors((current) => ({ ...current, [name]: '' }))
    setSubmissionError('')
  }

  function validate() {
    const nextErrors = {}
    if (!values.clientId || !clients.some((client) => client.id === values.clientId)) nextErrors.clientId = 'Choose a client for this invoice.'
    if (values.projectId && !availableProjects.some((project) => project.id === values.projectId)) {
      nextErrors.projectId = 'Choose a project linked to the selected client.'
    }
    if (!values.amount.trim() || !Number.isFinite(Number(values.amount)) || Number(values.amount) < 0) nextErrors.amount = 'Enter a valid amount of zero or more.'
    if (!values.issueDate) nextErrors.issueDate = 'Choose an issue date.'
    if (!values.dueDate) nextErrors.dueDate = 'Choose a due date.'
    else if (values.issueDate && values.dueDate < values.issueDate) nextErrors.dueDate = 'Due date must be on or after the issue date.'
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
        projectId: values.projectId || '',
        amount: Number(values.amount),
        notes: values.notes.trim(),
      })
      if (saved) onClose()
      else setSubmissionError('The invoice could not be saved. Check local storage and try again.')
    } catch {
      setSubmissionError('The invoice could not be saved. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  function fieldError(name) {
    return errors[name] ? <p id={`${name}-error`} className="mt-1.5 text-xs font-medium text-rose-600">{errors[name]}</p> : null
  }

  return (
    <Modal open={open} onClose={onClose} title={invoice ? `Edit ${invoice.invoiceNumber}` : 'Create invoice'} footer={(
      <>
        <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
        <Button type="submit" form="invoice-form" disabled={saving || clients.length === 0}>{saving ? 'Saving…' : invoice ? 'Save changes' : 'Create invoice'}</Button>
      </>
    )}>
      <form id="invoice-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
        {clients.length === 0 && <p className="rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800">Add a client before creating an invoice.</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Client <span className="text-rose-600">*</span>
            <select name="clientId" value={values.clientId} onChange={changeField} required aria-invalid={Boolean(errors.clientId)} aria-describedby={errors.clientId ? 'clientId-error' : undefined} className={fieldClass}>
              <option value="">Select a client</option>
              {clients.map((client) => <option key={client.id} value={client.id}>{client.company}</option>)}
            </select>
            {fieldError('clientId')}
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Project <span className="font-normal text-slate-400">(optional)</span>
            <select name="projectId" value={values.projectId} onChange={changeField} aria-invalid={Boolean(errors.projectId)} aria-describedby={errors.projectId ? 'projectId-error' : undefined} className={fieldClass}>
              <option value="">No project linked</option>
              {availableProjects.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
            </select>
            {fieldError('projectId')}
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Amount <span className="text-rose-600">*</span>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">$</span>
              <input type="number" name="amount" min="0" step="0.01" value={values.amount} onChange={changeField} required aria-invalid={Boolean(errors.amount)} aria-describedby={errors.amount ? 'amount-error' : undefined} className={`${fieldClass} mt-0 pl-7`} placeholder="0.00" />
            </div>
            {fieldError('amount')}
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Status
            <select name="status" value={values.status} onChange={changeField} className={fieldClass}>
              {invoiceStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
            </select>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Issue date <span className="text-rose-600">*</span>
            <input type="date" name="issueDate" value={values.issueDate} onChange={changeField} required aria-invalid={Boolean(errors.issueDate)} aria-describedby={errors.issueDate ? 'issueDate-error' : undefined} className={fieldClass} />
            {fieldError('issueDate')}
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Due date <span className="text-rose-600">*</span>
            <input type="date" name="dueDate" value={values.dueDate} onChange={changeField} required aria-invalid={Boolean(errors.dueDate)} aria-describedby={errors.dueDate ? 'dueDate-error' : undefined} className={fieldClass} />
            {fieldError('dueDate')}
          </label>
        </div>

        <label className="block text-sm font-medium text-slate-700">
          Notes <span className="font-normal text-slate-400">(optional)</span>
          <textarea name="notes" value={values.notes} onChange={changeField} rows="3" className={fieldClass} placeholder="Add a short description or payment note" />
        </label>
        {!invoice && <p className="text-xs text-slate-500">An invoice number will be assigned automatically when you save.</p>}
        {submissionError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{submissionError}</p>}
      </form>
    </Modal>
  )
}

export default InvoiceFormModal
