import { createEntityService, STORAGE_KEYS } from './storage.js'

const storedProjects = createEntityService(STORAGE_KEYS.projects, 'project')
const projectStatuses = new Set(['planning', 'in_progress', 'review', 'completed'])
const taskStatuses = new Set(['todo', 'doing', 'done'])
const projectFields = ['clientId', 'title', 'budget', 'deadline', 'status', 'tasks']

const cleanString = (value) => String(value ?? '').trim()

function createTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function normalizeTask(task = {}) {
  return {
    id: cleanString(task.id) || createTaskId(),
    title: cleanString(task.title),
    status: taskStatuses.has(task.status) ? task.status : 'todo',
  }
}

function normalizeProject(project = {}, fallback = {}) {
  const source = { ...fallback, ...project }
  const numericBudget = Number(source.budget)

  return {
    clientId: cleanString(source.clientId),
    title: cleanString(source.title),
    budget: Number.isFinite(numericBudget) ? Math.max(0, numericBudget) : 0,
    deadline: cleanString(source.deadline),
    status: projectStatuses.has(source.status)
      ? source.status
      : projectStatuses.has(fallback.status) ? fallback.status : 'planning',
    tasks: Array.isArray(source.tasks) ? source.tasks.map(normalizeTask) : [],
  }
}

export const getAll = storedProjects.getAll
export const getById = storedProjects.getById
export const remove = storedProjects.remove

export function create(project = {}) {
  return storedProjects.create(normalizeProject(project))
}

export function update(projectId, changes = {}) {
  const current = storedProjects.getById(projectId)
  if (!current) return null

  const allowedChanges = Object.fromEntries(
    projectFields.filter((field) => Object.hasOwn(changes, field)).map((field) => [field, changes[field]]),
  )
  return storedProjects.update(projectId, normalizeProject(allowedChanges, current))
}

export function calculateProgress(tasks) {
  if (!Array.isArray(tasks) || tasks.length === 0) return 0
  const completed = tasks.filter((task) => task?.status === 'done').length
  return Math.round((completed / tasks.length) * 100)
}

// Progress is derived from task statuses on read, keeping the persisted project free of stale percentages.
export function addTask(projectId, title) {
  const project = getById(projectId)
  const normalizedTitle = cleanString(title)
  if (!project || !normalizedTitle) return null

  const task = { id: createTaskId(), title: normalizedTitle, status: 'todo' }
  return update(projectId, { tasks: [...(project.tasks ?? []), task] })
}

export function updateTaskStatus(projectId, taskId, newStatus) {
  const project = getById(projectId)
  if (!project || !taskStatuses.has(newStatus)) return null
  if (!(project.tasks ?? []).some((task) => task.id === taskId)) return null

  const tasks = project.tasks.map((task) => task.id === taskId ? { ...task, status: newStatus } : task)
  return update(projectId, { tasks })
}

export function removeTask(projectId, taskId) {
  const project = getById(projectId)
  if (!project || !(project.tasks ?? []).some((task) => task.id === taskId)) return null
  return update(projectId, { tasks: project.tasks.filter((task) => task.id !== taskId) })
}
