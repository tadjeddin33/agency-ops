import { createEntityService, STORAGE_KEYS } from './storage.js'

const invoices = createEntityService(STORAGE_KEYS.invoices, 'invoice')

export const { getAll, getById, create, update, remove } = invoices
