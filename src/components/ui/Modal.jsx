import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'
import Button from './Button.jsx'

// A shared stack ensures Escape closes only the last opened modal when dialogs overlap.
const openModalStack = []
let bodyOverflowBeforeModals = null

function Modal({ open, onClose, title, children, footer, printable = false }) {
  const titleId = useId()
  const dialogRef = useRef(null)
  const onCloseRef = useRef(onClose)

  useLayoutEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return undefined

    const previousFocus = document.activeElement
    const modalToken = Symbol('open-modal')
    if (openModalStack.length === 0) bodyOverflowBeforeModals = document.body.style.overflow
    openModalStack.push(modalToken)
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape' && openModalStack.at(-1) === modalToken) {
        event.preventDefault()
        onCloseRef.current?.()
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = dialogRef.current.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (!focusable.length) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      const stackIndex = openModalStack.indexOf(modalToken)
      const wasTopmost = openModalStack.at(-1) === modalToken
      if (stackIndex !== -1) openModalStack.splice(stackIndex, 1)
      document.body.style.overflow = openModalStack.length ? 'hidden' : bodyOverflowBeforeModals ?? ''
      if (openModalStack.length === 0) bodyOverflowBeforeModals = null
      document.removeEventListener('keydown', handleKeyDown)
      if (wasTopmost) previousFocus?.focus?.()
    }
  }, [open])

  if (!open) return null

  return (
    <div
      data-print-modal={printable ? '' : undefined}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <section
        ref={dialogRef}
        data-modal-dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="my-auto flex max-h-[min(90vh,48rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15 focus:outline-none"
      >
        <header className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id={titleId} className="text-base font-semibold text-slate-900">{title}</h2>
          <Button variant="ghost" size="sm" icon={X} aria-label="Close dialog" onClick={onClose} className="h-9 w-9 px-0" />
        </header>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">{footer}</footer>}
      </section>
    </div>
  )
}

export default Modal
