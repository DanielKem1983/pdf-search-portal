import { PropsWithChildren, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

type MobileWizardProps = {
  isOpen: boolean
  onClose: () => void
  title?: string
}

function useScrollLock(isLocked: boolean) {
  useEffect(() => {
    const htmlEl = document.documentElement
    const bodyEl = document.body
    if (isLocked) {
      const prevHtmlOverflow = htmlEl.style.overflow
      const prevBodyOverflow = bodyEl.style.overflow
      htmlEl.style.overflow = 'hidden'
      bodyEl.style.overflow = 'hidden'
      return () => {
        htmlEl.style.overflow = prevHtmlOverflow
        bodyEl.style.overflow = prevBodyOverflow
      }
    }
  }, [isLocked])
}

export function MobileWizard({ isOpen, onClose, title, children }: PropsWithChildren<MobileWizardProps>) {
  useScrollLock(isOpen)

  // Close on ESC
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const containerRef = useRef<HTMLDivElement | null>(null)

  if (!isOpen) return null

  return createPortal(
    <div
      aria-modal="true"
      role="dialog"
      aria-label={title}
      className="fixed inset-0 z-[2000] flex items-center justify-center"
    >
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />
      <div
        ref={containerRef}
        className="relative w-screen h-[100dvh] p-[env(safe-area-inset-top)_env(safe-area-inset-right)_env(safe-area-inset-bottom)_env(safe-area-inset-left)] flex items-center justify-center"
      >
        <div className="mx-4 w-full max-w-sm rounded-xl bg-white text-black shadow-2xl ring-1 ring-black/5 dark:bg-zinc-900 dark:text-white">
          {title ? (
            <div className="px-4 pt-4 text-base font-semibold">{title}</div>
          ) : null}
          <div className="p-4">
            {children}
          </div>
          <div className="flex justify-end gap-2 px-4 pb-4">
            <button
              className="rounded-md bg-zinc-100 px-3 py-2 text-sm hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default MobileWizard

