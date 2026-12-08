import { createEntityService, STORAGE_KEYS } from './storage.js'
import { getAll as getProjects } from './projectsService.js'
import { getAll as getInvoices } from './invoicesService.js'
import { calculateInvoiceTotal } from '../utils/formatters.js'

const storedClients = createEntityService(STORAGE_KEYS.clients, 'client')

const clientFields = ['name', 'company', 'email', 'phone']
const cleanString = (value) => String(value ?? '').trim()

export const getAll = storedClients.getAll
export const getById = storedClients.getById
export const remove = storedClients.remove

export function create(client = {}) {
  const normalized = Object.fromEntries(
    clientFields.map((field) => [field, cleanString(client[field])]),
  )
  normalized.email = normalized.email.toLowerCase()
  normalized.status = client.status === 'inactive' ? 'inactive' : 'active'
  normalized.createdAt = cleanString(client.createdAt) || new Date().toISOString()

  // The storage service assigns the new ID; this layer owns client-specific defaults.
  return storedClients.create(normalized)
}

export function update(id, changes = {}) {
  if (!storedClients.getById(id)) return null

  const normalized = {}
  clientFields.forEach((field) => {
    if (Object.hasOwn(changes, field)) normalized[field] = cleanString(changes[field])
  })
  if (Object.hasOwn(changes, 'email')) normalized.email = normalized.email.toLowerCase()
  if (Object.hasOwn(changes, 'status')) {
    normalized.status = changes.status === 'inactive' ? 'inactive' : 'active'
  }

  // Only whitelisted client fields are merged, so ID and creation time stay stable.
  return storedClients.update(id, normalized)
}

export function getClientWithStats(clientId) {
  const client = getById(clientId)
  if (!client) return null

  const projects = getProjects().filter((project) => project.clientId === clientId)
  const invoices = getInvoices().filter((invoice) => invoice.clientId === clientId)
  // Drafts are proposals rather than billed revenue; paid totals are a subset of billed invoices.
  const billedInvoices = invoices.filter((invoice) => invoice.status !== 'draft')

  return {
    ...client,
    projects,
    invoices,
    totalBilled: billedInvoices.reduce((total, invoice) => total + calculateInvoiceTotal(invoice), 0),
    totalPaid: invoices
      .filter((invoice) => invoice.status === 'paid')
      .reduce((total, invoice) => total + calculateInvoiceTotal(invoice), 0),
  }
}
