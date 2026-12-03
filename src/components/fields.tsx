import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

const AUTO_SIZED = typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content')

interface TextFieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
  className?: string
}

export function TextField({ label, value, onChange, placeholder, type = 'text', className }: TextFieldProps) {
  const id = useId()
  return (
    <div className={`field ${className ?? ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

/** A textarea that grows with its content. */
export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  hideLabel,
}: TextFieldProps & { hideLabel?: boolean }) {
  const id = useId()
  const ref = useRef<HTMLTextAreaElement>(null)
  // Browsers with `field-sizing: content` size the box in CSS; others measure on change and on resize.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || AUTO_SIZED) return
    const fit = () => {
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight + 2}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el.parentElement ?? el)
    return () => ro.disconnect()
  }, [value])
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>
        {label}
      </label>
      <textarea ref={ref} id={id} rows={1} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/** Editable bullet list with add, remove and reorder. */
export function BulletList({ items, onChange, label }: { items: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <div className="bullets">
      <ul aria-label={label}>
        {items.map((b, i) => (
          <li key={i}>
            <span className="dot" aria-hidden>
              •
            </span>
            <TextArea
              label={`${label} ${i + 1}`}
              hideLabel
              value={b}
              onChange={(v) => onChange(items.map((x, j) => (j === i ? v : x)))}
            />
            <div className="row-tools">
              <IconButton label="Move up" disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))}>
                ↑
              </IconButton>
              <IconButton label="Move down" disabled={i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))}>
                ↓
              </IconButton>
              <IconButton label="Delete bullet" onClick={() => onChange(items.filter((_, j) => j !== i))}>
                ×
              </IconButton>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="link-btn" onClick={() => onChange([...items, ''])}>
        + Add bullet
      </button>
    </div>
  )
}

/** Chips with an inline input; Enter or comma adds, Backspace on empty removes the last. */
export function ChipInput({ items, onChange, label }: { items: string[]; onChange: (v: string[]) => void; label: string }) {
  const [draft, setDraft] = useState('')
  const id = useId()
  const commit = () => {
    const parts = draft
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !items.includes(s))
    if (parts.length) onChange([...items, ...parts])
    setDraft('')
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      commit()
    } else if (e.key === 'Backspace' && !draft && items.length) onChange(items.slice(0, -1))
  }
  return (
    <div className="chips">
      {items.map((s) => (
        <span className="chip" key={s}>
          {s}
          <button type="button" aria-label={`Remove ${s}`} onClick={() => onChange(items.filter((x) => x !== s))}>
            ×
          </button>
        </span>
      ))}
      <label htmlFor={id} className="sr-only">
        Add to {label}
      </label>
      <input
        id={id}
        className="chip-input"
        value={draft}
        placeholder="Add…"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKey}
        onBlur={commit}
      />
    </div>
  )
}

export function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  )
}
