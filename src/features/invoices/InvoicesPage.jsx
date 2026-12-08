import { CircleDollarSign, ReceiptText } from 'lucide-react'
import Badge from '../../components/ui/Badge.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { getAll } from '../../services/invoicesService.js'
import { calculateInvoiceTotal, formatCurrency, formatDate } from '../../utils/formatters.js'
import { useServiceData } from '../../utils/useServiceData.js'

function InvoicesPage() {
  const invoices = useServiceData(getAll)
  const clients = useServiceData(getClients)
  const clientNames = Object.fromEntries(clients.map((client) => [client.id, client.company]))
  const outstanding = invoices
    .filter((invoice) => ['sent', 'overdue'].includes(invoice.status))
    .reduce((total, invoice) => total + calculateInvoiceTotal(invoice), 0)
  const paidCount = invoices.filter((invoice) => invoice.status === 'paid').length
  const overdueCount = invoices.filter((invoice) => invoice.status === 'overdue').length

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-indigo-600">Finance</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Invoices</h2>
        <p className="mt-2 text-sm text-slate-500">A clear view of billing status and expected payments.</p>
      </div>

      <section aria-label="Invoice metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total invoices" value={invoices.length} icon={ReceiptText} subtitle="Across every status" />
        <StatCard title="Outstanding" value={formatCurrency(outstanding)} icon={CircleDollarSign} subtitle="Sent and overdue balance" />
        <StatCard title="Paid" value={paidCount} icon={ReceiptText} subtitle="Settled invoices" />
        <StatCard title="Overdue" value={overdueCount} icon={ReceiptText} subtitle="Past their due date" />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.025]">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">Invoice register</h3>
          <p className="mt-1 text-xs text-slate-500">Invoice details loaded from the local workspace service</p>
        </div>
        {invoices.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">Invoice</th>
                  <th className="px-5 py-3">Client</th>
                  <th className="px-5 py-3">Issued</th>
                  <th className="px-5 py-3">Due date</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="text-slate-600">
                    <td className="px-5 py-4 font-semibold text-slate-800">{invoice.invoiceNumber}</td>
                    <td className="px-5 py-4">{clientNames[invoice.clientId] ?? 'Unknown client'}</td>
                    <td className="px-5 py-4">{formatDate(invoice.issueDate)}</td>
                    <td className="px-5 py-4">{formatDate(invoice.dueDate)}</td>
                    <td className="px-5 py-4 text-right font-semibold text-slate-800">{formatCurrency(calculateInvoiceTotal(invoice))}</td>
                    <td className="px-5 py-4"><Badge status={invoice.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={ReceiptText} title="No invoices yet" description="Your invoice register is empty. Reset the demo data to load sample billing records." />
        )}
      </section>
    </div>
  )
}

export default InvoicesPage
