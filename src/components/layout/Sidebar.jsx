import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { BriefcaseBusiness, Building2, FolderKanban, LayoutDashboard, ReceiptText, RotateCcw } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Modal from '../ui/Modal.jsx'
import { resetDemoData } from '../../services/storage.js'

const navigation = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Clients', to: '/clients', icon: Building2 },
  { label: 'Projects', to: '/projects', icon: FolderKanban },
  { label: 'Invoices', to: '/invoices', icon: ReceiptText },
]

function Sidebar({ mobileOpen, onClose, collapsed }) {
  const [resetConfirmationOpen, setResetConfirmationOpen] = useState(false)

  function confirmReset() {
    resetDemoData()
    setResetConfirmationOpen(false)
    onClose?.()
  }

  return (
    <>
      <button
        type="button"
        aria-label="Close navigation"
        tabIndex={mobileOpen ? 0 : -1}
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-slate-950/30 transition-opacity md:hidden ${mobileOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}
      />
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-5 transition-all duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${collapsed ? 'md:w-19 md:px-3' : 'md:w-72'} ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
            <BriefcaseBusiness aria-hidden="true" className="h-5 w-5" />
          </div>
          <div className={collapsed ? 'md:hidden' : ''}>
            <p className="text-sm font-bold tracking-tight text-slate-900">AgencyOps</p>
            <p className="text-xs text-slate-500">Operations workspace</p>
          </div>
        </div>

        <div className={`mt-9 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 ${collapsed ? 'md:hidden' : ''}`}>Workspace</div>
        <nav aria-label="Main navigation" className="mt-2 space-y-1">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              title={collapsed ? label : undefined}
              aria-label={collapsed ? label : undefined}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${collapsed ? 'md:justify-center md:px-0' : ''} ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <Icon aria-hidden="true" className="h-4.5 w-4.5" />
              <span className={collapsed ? 'md:hidden' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-slate-100 pt-4">
          <Button
            variant="ghost"
            size="md"
            icon={RotateCcw}
            onClick={() => setResetConfirmationOpen(true)}
            className={`w-full text-slate-500 ${collapsed ? 'md:justify-center md:px-0' : 'justify-start'}`}
          >
            <span className={collapsed ? 'md:hidden' : ''}>Reset demo data</span>
          </Button>
          <div className={`mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3 ${collapsed ? 'md:justify-center md:px-0' : ''}`}>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">ST</div>
            <div className={`min-w-0 ${collapsed ? 'md:hidden' : ''}`}>
              <p className="truncate text-sm font-semibold text-slate-800">Studio team</p>
              <p className="truncate text-xs text-slate-500">Agency workspace</p>
            </div>
          </div>
        </div>
      </aside>

      <Modal open={resetConfirmationOpen} onClose={() => setResetConfirmationOpen(false)} title="Reset demo data?" footer={(
        <>
          <Button variant="secondary" onClick={() => setResetConfirmationOpen(false)}>Cancel</Button>
          <Button variant="danger" icon={RotateCcw} onClick={confirmReset}>Reset demo data</Button>
        </>
      )}>
        <p className="text-sm leading-6 text-slate-600">
          This restores the original sample clients, projects, and invoices in this browser. Any changes made to the demo workspace will be replaced.
        </p>
      </Modal>
    </>
  )
}

export default Sidebar
