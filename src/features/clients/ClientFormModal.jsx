import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const inputClass = 'mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'

function ClientFormModal({ open, onClose, client, onSubmit }) {
  const [values, setValues] = useState(() => ({
    name: client?.name ?? '',
    company: client?.company ?? '',
    email: client?.email ?? '',
    phone: client?.phone ?? '',
    status: client?.status ?? 'active',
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
    if (!values.name.trim()) nextErrors.name = 'Enter a contact name.'
    if (!values.company.trim()) nextErrors.company = 'Enter a company name.'
    if (!values.email.trim()) nextErrors.email = 'Enter an email address.'
    else if (!emailPattern.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!validate()) return

    setSaving(true)
    setSubmissionError('')
    try {
      const savedClient = await onSubmit({ ...values, name: values.name.trim(), company: values.company.trim(), email: values.email.trim(), phone: values.phone.trim() })
      if (savedClient) onClose()
      else setSubmissionError('The client could not be saved. Check local storage and try again.')
    } catch {
      setSubmissionError('The client could not be saved. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  function fieldError(name) {
    return errors[name] ? <p id={`${name}-error`} className="mt-1.5 text-xs font-medium text-rose-600">{errors[name]}</p> : null
  }

  return (
    <Modal open={open} onClose={onClose} title={client ? 'Edit client' : 'Add client'} footer={(
      <>
        <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
        <Button type="submit" form="client-form" disabled={saving}>{saving ? 'Saving…' : client ? 'Save changes' : 'Create client'}</Button>
      </>
    )}>
      <form id="client-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Contact name <span className="text-rose-600">*</span>
            <input name="name" value={values.name} onChange={changeField} autoFocus required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} className={inputClass} placeholder="e.g. Maya Chen" />
            {fieldError('name')}
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Company <span className="text-rose-600">*</span>
            <input name="company" value={values.company} onChange={changeField} required aria-invalid={Boolean(errors.company)} aria-describedby={errors.company ? 'company-error' : undefined} className={inputClass} placeholder="e.g. Northstar Health" />
            {fieldError('company')}
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Email <span className="text-rose-600">*</span>
            <input type="email" name="email" value={values.email} onChange={changeField} required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} className={inputClass} placeholder="name@company.com" />
            {fieldError('email')}
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Phone <span className="font-normal text-slate-400">(optional)</span>
            <input type="tel" name="phone" value={values.phone} onChange={changeField} className={inputClass} placeholder="+1 (555) 000-0000" />
          </label>
        </div>

        <label className="block text-sm font-medium text-slate-700">
          Status
          <select name="status" value={values.status} onChange={changeField} className={inputClass}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>

        {submissionError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{submissionError}</p>}
      </form>
    </Modal>
  )
}

export default ClientFormModal
