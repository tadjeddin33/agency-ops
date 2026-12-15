import { createEntityService, STORAGE_KEYS } from './storage.js'
import { calculateInvoiceTotal } from '../utils/formatters.js'

const storedInvoices = createEntityService(STORAGE_KEYS.invoices, 'invoice')
const invoiceStatuses = new Set(['draft', 'sent', 'paid', 'overdue'])
const invoiceFields = ['invoiceNumber', 'clientId', 'projectId', 'amount', 'issueDate', 'dueDate', 'status', 'notes']
const cleanString = (value) => String(value ?? '').trim()

function normalizeInvoice(invoice = {}, fallback = {}) {
  const source = { ...fallback, ...invoice }
  const hasAmount = source.amount !== undefined && source.amount !== null && source.amount !== ''
  const numericAmount = hasAmount ? Number(source.amount) : calculateInvoiceTotal(source)

  return {
    ...source,
    invoiceNumber: cleanString(source.invoiceNumber),
    clientId: cleanString(source.clientId),
    projectId: cleanString(source.projectId),
    amount: Number.isFinite(numericAmount) ? Math.max(0, numericAmount) : 0,
    issueDate: cleanString(source.issueDate),
    dueDate: cleanString(source.dueDate),
    status: invoiceStatuses.has(source.status) ? source.status : 'draft',
    notes: cleanString(source.notes),
  }
}

export function getAll() {
  return storedInvoices.getAll().map((invoice) => normalizeInvoice(invoice))
}

export function getById(invoiceId) {
  const invoice = storedInvoices.getById(invoiceId)
  return invoice ? normalizeInvoice(invoice) : null
}

function nextInvoiceNumber() {
  const lastNumber = getAll().reduce((maximum, invoice) => {
    const match = invoice.invoiceNumber.match(/^INV-(\d+)$/i)
    return match ? Math.max(maximum, Number(match[1])) : maximum
  }, 1000)
  return `INV-${lastNumber + 1}`
}

export function create(invoice = {}) {
  const normalized = normalizeInvoice({
    ...invoice,
    invoiceNumber: cleanString(invoice.invoiceNumber) || nextInvoiceNumber(),
    status: invoice.status ?? 'draft',
  })
  return storedInvoices.create(normalized)
}

export function update(invoiceId, changes = {}) {
  const current = getById(invoiceId)
  if (!current) return null

  const allowedChanges = Object.fromEntries(
    invoiceFields.filter((field) => Object.hasOwn(changes, field)).map((field) => [field, changes[field]]),
  )
  return storedInvoices.update(invoiceId, normalizeInvoice(allowedChanges, current))
}

// Drafts are excluded from billed totals; sent and overdue balances stay distinct to avoid double-counting.
export function getInvoicesSummary(invoices) {
  const list = Array.isArray(invoices) ? invoices : []
  const amountFor = (invoice) => calculateInvoiceTotal(invoice)
  const billedInvoices = list.filter((invoice) => invoice.status !== 'draft')

  return {
    totalAmount: billedInvoices.reduce((total, invoice) => total + amountFor(invoice), 0),
    paidAmount: list.filter((invoice) => invoice.status === 'paid').reduce((total, invoice) => total + amountFor(invoice), 0),
    pendingAmount: list.filter((invoice) => invoice.status === 'sent').reduce((total, invoice) => total + amountFor(invoice), 0),
    overdueAmount: list.filter((invoice) => invoice.status === 'overdue').reduce((total, invoice) => total + amountFor(invoice), 0),
    count: list.length,
  }
}

// Use the normal update path so paid status changes persist and notify every subscribed view.
export function markAsPaid(invoiceId) {
  const invoice = getById(invoiceId)
  if (!invoice) return null
  return update(invoiceId, { status: 'paid' })
}

export const remove = storedInvoices.remove
