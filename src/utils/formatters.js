const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const invoiceCurrencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatCurrency(value) {
  return currencyFormatter.format(Number(value) || 0)
}

export function formatInvoiceAmount(value) {
  return invoiceCurrencyFormatter.format(Number(value) || 0)
}

export function formatDate(value) {
  if (!value) return '—'
  const dateValue = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00Z` : value
  const date = new Date(dateValue)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

// Invoice discounts are stored as fixed currency amounts; taxRate is a percentage.
export function calculateInvoiceTotal(invoice) {
  if (invoice?.amount !== undefined && invoice?.amount !== null && invoice?.amount !== '') {
    const amount = Number(invoice.amount)
    if (Number.isFinite(amount)) return Math.max(0, amount)
  }

  const subtotal = (invoice?.items ?? []).reduce(
    (total, item) => total + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0,
  )
  const taxableAmount = Math.max(0, subtotal - (Number(invoice?.discount) || 0))
  return taxableAmount * (1 + (Number(invoice?.taxRate) || 0) / 100)
}

export function formatLabel(value = '') {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}
