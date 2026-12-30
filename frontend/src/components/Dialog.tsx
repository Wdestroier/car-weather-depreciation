import { AppLocalization } from '../locales/AppLocalization'
import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import './Dialog.css'

type Props = { title: string; children: ReactNode; busy?: boolean; close: () => void }

export function Dialog({ title, children, busy, close }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => (busy ? e.preventDefault() : close())}
      onClick={(e) => {
        if (e.target === ref.current && !busy) close()
      }}
    >
      <div className="panel">
        <div className="row">
          <h2 id="dialog-title">{title}</h2>
          <button aria-label={AppLocalization.current.close} disabled={busy} onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
