export const STORAGE_KEYS = {
  clients: 'agencyops.clients.v1',
  projects: 'agencyops.projects.v1',
  invoices: 'agencyops.invoices.v1',
}

const DATA_CHANGE_EVENT = 'agencyops:data-change'

function dateOffset(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

function buildSeedData() {
  const clients = [
    {
      id: 'client-northstar',
      name: 'Maya Chen',
      company: 'Northstar Health',
      email: 'maya.chen@northstarhealth.com',
      phone: '+1 (415) 555-0184',
      status: 'active',
      createdAt: dateOffset(-142),
    },
    {
      id: 'client-olive',
      name: 'Jordan Ellis',
      company: 'Olive & Oak Studio',
      email: 'jordan@oliveandoak.co',
      phone: '+1 (312) 555-0132',
      status: 'active',
      createdAt: dateOffset(-96),
    },
    {
      id: 'client-vertex',
      name: 'Priya Nair',
      company: 'Vertex Analytics',
      email: 'priya@vertexanalytics.io',
      phone: '+1 (646) 555-0167',
      status: 'active',
      createdAt: dateOffset(-63),
    },
    {
      id: 'client-harbor',
      name: 'Ethan Brooks',
      company: 'Harbor & Pine',
      email: 'ethan@harborandpine.com',
      phone: '+1 (206) 555-0145',
      status: 'inactive',
      createdAt: dateOffset(-218),
    },
  ]

  const projects = [
    {
      id: 'project-northstar-brand',
      clientId: 'client-northstar',
      title: 'Patient-first brand refresh',
      budget: 24500,
      deadline: dateOffset(18),
      status: 'in_progress',
      tasks: [
        { id: 'task-ns-1', title: 'Brand discovery workshop', status: 'done' },
        { id: 'task-ns-2', title: 'Visual identity concepts', status: 'doing' },
        { id: 'task-ns-3', title: 'Brand guidelines handoff', status: 'todo' },
      ],
    },
    {
      id: 'project-olive-commerce',
      clientId: 'client-olive',
      title: 'Olive & Oak storefront',
      budget: 18200,
      deadline: dateOffset(32),
      status: 'review',
      tasks: [
        { id: 'task-oo-1', title: 'Product page design', status: 'done' },
        { id: 'task-oo-2', title: 'Mobile storefront QA', status: 'doing' },
        { id: 'task-oo-3', title: 'Launch checklist', status: 'todo' },
      ],
    },
    {
      id: 'project-vertex-dashboard',
      clientId: 'client-vertex',
      title: 'Analytics dashboard MVP',
      budget: 32000,
      deadline: dateOffset(48),
      status: 'planning',
      tasks: [
        { id: 'task-va-1', title: 'Map key user journeys', status: 'done' },
        { id: 'task-va-2', title: 'Define reporting model', status: 'todo' },
        { id: 'task-va-3', title: 'Prototype core views', status: 'todo' },
      ],
    },
    {
      id: 'project-harbor-campaign',
      clientId: 'client-harbor',
      title: 'Spring collection campaign',
      budget: 12600,
      deadline: dateOffset(-24),
      status: 'completed',
      tasks: [
        { id: 'task-hp-1', title: 'Campaign concept', status: 'done' },
        { id: 'task-hp-2', title: 'Creative production', status: 'done' },
        { id: 'task-hp-3', title: 'Performance recap', status: 'done' },
      ],
    },
  ]

  const invoices = [
    {
      id: 'invoice-1048',
      invoiceNumber: 'INV-1048',
      clientId: 'client-northstar',
      projectId: 'project-northstar-brand',
      issueDate: dateOffset(-14),
      dueDate: dateOffset(16),
      status: 'sent',
      taxRate: 8.25,
      discount: 500,
      items: [
        { id: 'item-1048-1', description: 'Brand strategy & discovery', quantity: 1, unitPrice: 8500 },
        { id: 'item-1048-2', description: 'Visual identity system', quantity: 1, unitPrice: 12000 },
      ],
    },
    {
      id: 'invoice-1047',
      invoiceNumber: 'INV-1047',
      clientId: 'client-olive',
      projectId: 'project-olive-commerce',
      issueDate: dateOffset(-42),
      dueDate: dateOffset(-12),
      status: 'overdue',
      taxRate: 8.25,
      discount: 0,
      items: [
        { id: 'item-1047-1', description: 'Storefront design phase', quantity: 1, unitPrice: 6200 },
        { id: 'item-1047-2', description: 'Development milestone', quantity: 1, unitPrice: 4800 },
      ],
    },
    {
      id: 'invoice-1046',
      invoiceNumber: 'INV-1046',
      clientId: 'client-harbor',
      projectId: 'project-harbor-campaign',
      issueDate: dateOffset(-86),
      dueDate: dateOffset(-56),
      status: 'paid',
      taxRate: 8.25,
      discount: 300,
      items: [
        { id: 'item-1046-1', description: 'Campaign creative package', quantity: 1, unitPrice: 7600 },
        { id: 'item-1046-2', description: 'Production & delivery', quantity: 1, unitPrice: 5000 },
      ],
    },
    {
      id: 'invoice-1045',
      invoiceNumber: 'INV-1045',
      clientId: 'client-vertex',
      projectId: 'project-vertex-dashboard',
      issueDate: dateOffset(0),
      dueDate: dateOffset(30),
      status: 'draft',
      taxRate: 8.25,
      discount: 0,
      items: [
        { id: 'item-1045-1', description: 'Discovery & product planning', quantity: 1, unitPrice: 6800 },
        { id: 'item-1045-2', description: 'Dashboard design deposit', quantity: 1, unitPrice: 4200 },
      ],
    },
  ]

  return { clients, projects, invoices }
}

// Persistence stays behind this boundary so UI code only consumes service data.
export function getStorageItem(key, fallback) {
  if (typeof window === 'undefined') return fallback

  try {
    const storedValue = window.localStorage.getItem(key)
    return storedValue === null ? fallback : JSON.parse(storedValue)
  } catch {
    return fallback
  }
}

export function setStorageItem(key, value) {
  if (typeof window === 'undefined') return false

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

function storageKeyExists(key) {
  if (typeof window === 'undefined') return false

  try {
    return window.localStorage.getItem(key) !== null
  } catch {
    return false
  }
}

function notifyDataChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DATA_CHANGE_EVENT))
  }
}

export function initializeSeedData() {
  const seed = buildSeedData()
  const entries = [
    [STORAGE_KEYS.clients, seed.clients],
    [STORAGE_KEYS.projects, seed.projects],
    [STORAGE_KEYS.invoices, seed.invoices],
  ]

  entries.forEach(([key, value]) => {
    if (!storageKeyExists(key)) setStorageItem(key, value)
  })
}

export function resetDemoData() {
  const seed = buildSeedData()
  const entries = [
    [STORAGE_KEYS.clients, seed.clients],
    [STORAGE_KEYS.projects, seed.projects],
    [STORAGE_KEYS.invoices, seed.invoices],
  ]
  const saved = entries.map(([key, value]) => setStorageItem(key, value))
  notifyDataChange()
  return saved.every(Boolean)
}

function createId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function createEntityService(key, idPrefix) {
  function getAll() {
    const entities = getStorageItem(key, [])
    return Array.isArray(entities) ? entities : []
  }

  function getById(id) {
    return getAll().find((entity) => entity.id === id) ?? null
  }

  function create(entity) {
    const record = { ...entity, id: entity?.id ?? createId(idPrefix) }
    if (!setStorageItem(key, [record, ...getAll()])) return null
    notifyDataChange()
    return record
  }

  function update(id, changes) {
    const entities = getAll()
    const index = entities.findIndex((entity) => entity.id === id)
    if (index === -1) return null

    const updated = { ...entities[index], ...changes, id }
    entities[index] = updated
    if (!setStorageItem(key, entities)) return null
    notifyDataChange()
    return updated
  }

  function remove(id) {
    const entities = getAll()
    const remaining = entities.filter((entity) => entity.id !== id)
    if (remaining.length === entities.length) return false
    if (!setStorageItem(key, remaining)) return false
    notifyDataChange()
    return true
  }

  return { getAll, getById, create, update, remove }
}
