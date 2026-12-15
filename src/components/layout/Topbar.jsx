import { useEffect, useMemo, useRef, useState } from 'react'
import { Menu, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import Badge from '../ui/Badge.jsx'
import { getAll as getClients } from '../../services/clientsService.js'
import { getAll as getProjects } from '../../services/projectsService.js'
import { getAll as getInvoices } from '../../services/invoicesService.js'
import { formatDate, formatInvoiceAmount } from '../../utils/formatters.js'
import { useServiceData } from '../../utils/useServiceData.js'

const pageTitles = {
  '/': 'Dashboard',
  '/clients': 'Clients',
  '/projects': 'Projects',
  '/invoices': 'Invoices',
}

function Topbar({ onMenuClick, onSidebarToggle, sidebarCollapsed }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const clients = useServiceData(getClients)
  const projects = useServiceData(getProjects)
  const invoices = useServiceData(getInvoices)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const searchRootRef = useRef(null)
  const searchInputRef = useRef(null)
  const title = pageTitles[pathname] ?? 'Dashboard'

  // Search reads the same service snapshots as each page, then groups results without owning persistence.
  const resultGroups = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return []

    const clientNames = Object.fromEntries(clients.map((client) => [client.id, client.company]))
    return [
      {
        key: 'clients',
        label: 'Clients',
        items: clients.filter((client) => [client.name, client.company, client.email]
          .some((value) => value?.toLowerCase().includes(term)))
          .slice(0, 5)
          .map((client) => ({
            id: client.id,
            path: '/clients',
            title: client.company,
            subtitle: `${client.name} · ${client.email}`,
            status: client.status,
          })),
      },
      {
        key: 'projects',
        label: 'Projects',
        items: projects.filter((project) => project.title?.toLowerCase().includes(term))
          .slice(0, 5)
          .map((project) => ({
            id: project.id,
            path: '/projects',
            title: project.title,
            subtitle: `${clientNames[project.clientId] ?? 'Unknown Client'} · Due ${formatDate(project.deadline)}`,
            status: project.status,
          })),
      },
      {
        key: 'invoices',
        label: 'Invoices',
        items: invoices.filter((invoice) => [invoice.invoiceNumber, invoice.notes]
          .some((value) => value?.toLowerCase().includes(term)))
          .slice(0, 5)
          .map((invoice) => ({
            id: invoice.id,
            path: '/invoices',
            title: invoice.invoiceNumber,
            subtitle: `${clientNames[invoice.clientId] ?? 'Unknown Client'} · ${invoice.notes || formatInvoiceAmount(invoice.amount)}`,
            status: invoice.status,
          })),
      },
    ]
  }, [query, clients, projects, invoices])
  const flatResults = resultGroups.flatMap((group) => group.items.map((item) => ({ ...item, group: group.key })))
  const showResults = searchOpen && Boolean(query.trim())

  useEffect(() => {
    function handlePointerDown(event) {
      if (!searchRootRef.current?.contains(event.target)) setSearchOpen(false)
    }

    function handleGlobalKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
      if (event.key === 'Escape') setSearchOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleGlobalKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleGlobalKeyDown)
    }
  }, [])

  function selectResult(result) {
    navigate({ pathname: result.path, search: `?selected=${encodeURIComponent(result.id)}` })
    setQuery('')
    setSearchOpen(false)
    setActiveIndex(0)
    searchInputRef.current?.blur()
  }

  function handleSearchKeyDown(event) {
    if (event.key === 'ArrowDown' && flatResults.length) {
      event.preventDefault()
      setSearchOpen(true)
      setActiveIndex((index) => (index + 1) % flatResults.length)
    } else if (event.key === 'ArrowUp' && flatResults.length) {
      event.preventDefault()
      setSearchOpen(true)
      setActiveIndex((index) => (index - 1 + flatResults.length) % flatResults.length)
    } else if (event.key === 'Enter' && flatResults.length && showResults) {
      event.preventDefault()
      selectResult(flatResults[Math.min(activeIndex, flatResults.length - 1)])
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-18 items-center justify-between gap-5 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
          className="-ml-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <Menu aria-hidden="true" className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onSidebarToggle}
          className="-ml-2 hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 md:inline-flex"
        >
          {sidebarCollapsed ? <PanelLeftOpen aria-hidden="true" className="h-5 w-5" /> : <PanelLeftClose aria-hidden="true" className="h-5 w-5" />}
        </button>
        <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900">{title}</h1>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div ref={searchRootRef} className="relative hidden w-64 lg:block">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-slate-400">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
            <input
              ref={searchInputRef}
              type="search"
              aria-label="Global search"
              aria-expanded={showResults}
              aria-controls="global-search-results"
              aria-activedescendant={showResults && flatResults[activeIndex] ? `global-search-${flatResults[activeIndex].group}-${flatResults[activeIndex].id}` : undefined}
              placeholder="Search your workspace"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setSearchOpen(Boolean(event.target.value.trim()))
                setActiveIndex(0)
              }}
              onFocus={() => setSearchOpen(Boolean(query.trim()))}
              onKeyDown={handleSearchKeyDown}
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
            <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400">⌘ K</kbd>
          </label>

          {showResults && (
            <div id="global-search-results" role="listbox" aria-label="Global search results" className="absolute right-0 top-full z-50 mt-2 max-h-[min(70vh,32rem)] w-[min(28rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-slate-200 bg-white py-2 shadow-xl shadow-slate-900/10">
              {flatResults.length ? resultGroups.map((group) => group.items.length > 0 && (
                <section key={group.key} role="group" aria-label={group.label} className="py-1">
                  <h2 className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{group.label}</h2>
                  {group.items.map((item) => {
                    const resultIndex = flatResults.findIndex((result) => result.group === group.key && result.id === item.id)
                    const selected = resultIndex === activeIndex
                    return (
                      <button
                        key={item.id}
                        id={`global-search-${group.key}-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => setActiveIndex(resultIndex)}
                        onClick={() => selectResult(flatResults[resultIndex])}
                        className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${selected ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-slate-800">{item.title}</span>
                          <span className="mt-0.5 block truncate text-xs text-slate-500">{item.subtitle}</span>
                        </span>
                        <Badge status={item.status} className="shrink-0" />
                      </button>
                    )
                  })}
                </section>
              )) : (
                <p className="px-4 py-7 text-center text-sm text-slate-500">No clients, projects, or invoices match “{query.trim()}”.</p>
              )}
            </div>
          )}
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span className="hidden sm:inline">Local Mode</span>
          <span className="text-slate-400">(v1)</span>
        </span>
      </div>
    </header>
  )
}

export default Topbar
