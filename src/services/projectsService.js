import { createEntityService, STORAGE_KEYS } from './storage.js'

const projects = createEntityService(STORAGE_KEYS.projects, 'project')

export const { getAll, getById, create, update, remove } = projects
