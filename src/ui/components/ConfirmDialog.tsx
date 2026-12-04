import { useEffect, useRef } from 'react'

// A modal question with two answers, built on the native <dialog> element:
// the browser traps focus inside it, Escape cancels, and the page behind is
// inert while it is open.
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  body: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog === null) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="confirm"
      aria-labelledby="confirm-title"
      onClose={onCancel}
    >
      <h2 id="confirm-title" className="confirm-title">
        {title}
      </h2>
      <p className="confirm-body">{body}</p>
      <div className="confirm-actions">
        <button type="button" className="btn-neutral" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="button" className="btn-primary" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
