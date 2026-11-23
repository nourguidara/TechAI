import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'

const ICONS = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9 21v-6h6v6" /></>,
  chat: <><path d="M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z" /><path d="M8 10h8M8 14h5" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
  activity: <><path d="M3 12h4l2.5-6 4 12 2.5-6H21" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.7 2.7 0 1 1 4.4 2.2c-1 .8-1.9 1.3-1.9 2.8" /><path d="M12 17.5h.01" /></>,
  arrowRight: <><path d="M4 12h16" /><path d="m14 6 6 6-6 6" /></>,
  arrowLeft: <><path d="M20 12H4" /><path d="m10 18-6-6 6-6" /></>,
  chevronLeft: <path d="m15 18-6-6 6-6" />,
  chevronRight: <path d="m9 18 6-6-6-6" />,
  check: <path d="m4 12.5 5 5L20 6.5" />,
  checkCircle: <><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.7 2.7L16.5 9" /></>,
  x: <><path d="m6 6 12 12M18 6 6 18" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  filter: <><path d="M4 6h16M7 12h10M10 18h4" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  warning: <><path d="M12 3 2.5 20h19z" /><path d="M12 9v4M12 17h.01" /></>,
  cart: <><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M3 3h2l2.4 12h11.2L21 7H6" /></>,
  shield: <><path d="M12 3 4.5 6v5c0 4.6 3.2 8 7.5 10 4.3-2 7.5-5.4 7.5-10V6z" /><path d="m9 12 2 2 4-4" /></>,
  wallet: <><rect x="3" y="6" width="18" height="14" rx="2.5" /><path d="M3 10h18M16 15h2" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  contrast: <><circle cx="12" cy="12" r="9" /><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor" stroke="none" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  minus: <path d="M5 12h14" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  external: <><path d="M14 3h7v7" /><path d="M21 3 10 14" /><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" /></>,
  star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.9l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  sparkles: <><path d="m12 3 1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z" /><path d="M19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9z" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="2.5" /></>,
  refresh: <><path d="M20 6v5h-5" /><path d="M4 18v-5h5" /><path d="M5.5 9a7.5 7.5 0 0 1 12.2-3L20 11M4 13l2.3 5a7.5 7.5 0 0 0 12.2-3" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14" /></>,
}

export function Icon({ name, size = 24, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {ICONS[name] || ICONS.info}
    </svg>
  )
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  as = 'button',
  className = '',
  icon,
  iconAfter,
  ...props
}) {
  const Element = as
  return (
    <Element className={`button button--${variant} button--${size} ${className}`} {...props}>
      {icon ? <Icon name={icon} size={size === 'lg' ? 24 : 20} /> : null}
      <span>{children}</span>
      {iconAfter ? <Icon name={iconAfter} size={size === 'lg' ? 24 : 20} /> : null}
    </Element>
  )
}

export function Badge({ children, tone = 'neutral', icon }) {
  return (
    <span className={`badge badge--${tone}`}>
      {icon ? <Icon name={icon} size={16} /> : null}
      <span>{children}</span>
    </span>
  )
}

export function Spinner({ label = 'Loading' }) {
  return (
    <span className="spinner" role="status" aria-label={label}>
      <span className="spinner__ring" aria-hidden="true" />
    </span>
  )
}

export function LoadingPanel({ title = 'Loading', message = 'This should only take a moment.' }) {
  return (
    <div className="loading-panel" role="status" aria-live="polite">
      <Spinner label={title} />
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
    </div>
  )
}

export function EmptyState({ title, message, illustration = '/illustrations/empty.svg', action }) {
  return (
    <div className="empty-state">
      <img src={illustration} alt="" />
      <h2>{title}</h2>
      <p>{message}</p>
      {action}
    </div>
  )
}

export function Field({ label, hint, children, htmlFor, required = false }) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>
        {label}
        {required ? <span className="field__required"> (required)</span> : null}
      </label>
      {hint ? <p className="field__hint">{hint}</p> : null}
      {children}
    </div>
  )
}

export function QuantityStepper({ value, onChange, min = 1, max = 100, id = 'quantity' }) {
  return (
    <div className="quantity" role="group" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`} className="quantity__label">Quantity</span>
      <div className="quantity__controls">
        <button
          type="button"
          className="quantity__button"
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label="Decrease quantity"
          disabled={value <= min}
        >
          <Icon name="minus" size={20} />
        </button>
        <output id={id} aria-live="polite">{value}</output>
        <button
          type="button"
          className="quantity__button"
          onClick={() => onChange(Math.min(max, value + 1))}
          aria-label="Increase quantity"
          disabled={value >= max}
        >
          <Icon name="plus" size={20} />
        </button>
      </div>
    </div>
  )
}

export function Modal({ open, onClose, title, children, footer, eyebrow }) {
  const titleId = useId()
  const closeRef = useRef(null)
  const lastFocus = useRef(null)

  useEffect(() => {
    if (!open) return
    lastFocus.current = document.activeElement
    document.body.classList.add('modal-open')
    const timer = window.setTimeout(() => closeRef.current?.focus(), 20)
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab') return
      const nodes = document.querySelectorAll('.modal button, .modal a[href], .modal input, .modal select, .modal textarea, .modal [tabindex]:not([tabindex="-1"])')
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', handleKey)
      document.body.classList.remove('modal-open')
      lastFocus.current?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button ref={closeRef} type="button" className="modal__close" onClick={onClose} aria-label="Close dialog">
          <Icon name="x" size={24} />
        </button>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 id={titleId}>{title}</h2>
        <div className="modal__body">{children}</div>
        {footer ? <div className="modal__footer">{footer}</div> : null}
      </div>
    </div>
  )
}

const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const remove = useCallback((id) => {
    setToasts((items) => items.filter((item) => item.id !== id))
  }, [])
  const notify = useCallback((message, tone = 'info') => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((items) => [...items.slice(-2), { id, message, tone }])
    window.setTimeout(() => remove(id), 6000)
  }, [remove])
  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="toasts" role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast--${toast.tone}`}>
            <Icon name={toast.tone === 'danger' ? 'warning' : toast.tone === 'success' ? 'checkCircle' : 'info'} size={22} />
            <p>{toast.message}</p>
            <button type="button" onClick={() => remove(toast.id)} aria-label="Dismiss notification">
              <Icon name="x" size={20} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

export function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function ProgressSteps({ steps, current }) {
  return (
    <ol className="progress-steps" aria-label="Progress">
      {steps.map((step, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'todo'
        return (
          <li key={step} className={`progress-steps__item progress-steps__item--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="progress-steps__dot">{state === 'done' ? <Icon name="check" size={16} /> : index + 1}</span>
            <span>{step}</span>
          </li>
        )
      })}
    </ol>
  )
}
