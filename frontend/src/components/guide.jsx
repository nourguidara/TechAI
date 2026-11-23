import { useEffect, useRef } from 'react'
import { Button, Icon } from './ui'

const STEPS = [
  { title: 'Tell us what you need', text: 'Choose a product type, a budget in Tunisian dinars, and how many you want.' },
  { title: 'We compare the offers', text: 'The app checks prices, stock and listed specifications from the retailer catalog.' },
  { title: 'You choose one option', text: 'Read the reasons and the trade-offs. Nothing is ordered at this step.' },
  { title: 'You confirm separately', text: 'Check the exact product, total and email address. Then confirm or go back.' },
]

export function HelpDrawer({ open, onClose, onStart, textSize, setTextSize, contrast, setContrast }) {
  const closeRef = useRef(null)
  const drawerRef = useRef(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab') return
      const nodes = drawerRef.current?.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      if (!nodes?.length) return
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
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <aside className="drawer" ref={drawerRef} role="dialog" aria-modal="true" aria-labelledby="help-title">
        <div className="drawer__head">
          <div>
            <p className="eyebrow">Plain-language guide</p>
            <h2 id="help-title">How this works</h2>
          </div>
          <button ref={closeRef} type="button" className="icon-button" onClick={onClose} aria-label="Close help">
            <Icon name="x" size={26} />
          </button>
        </div>

        <div className="drawer__scroll">
          <ol className="guide-steps">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span className="guide-steps__number">{index + 1}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <section className="guide-section" aria-labelledby="words-title">
            <h3 id="words-title">Words you will see</h3>
            <dl className="plain-definitions">
              <div><dt>Budget</dt><dd>The most you want to spend in total, in TND.</dd></div>
              <div><dt>Offer</dt><dd>One product sold by one retailer, with its listed price.</dd></div>
              <div><dt>Sandbox order</dt><dd>A practice order inside this app. No money is taken and no retailer is contacted.</dd></div>
              <div><dt>Stock not listed</dt><dd>The retailer did not publish an exact quantity. Confirm before relying on it.</dd></div>
            </dl>
          </section>

          <section className="guide-section" aria-labelledby="access-title">
            <h3 id="access-title">Make it easier to read</h3>
            <p>Your choice is saved on this device.</p>
            <div className="segmented" role="group" aria-label="Text size">
              {[
                ['normal', 'Normal'],
                ['large', 'Large'],
                ['xlarge', 'Extra large'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={textSize === value ? 'is-active' : ''}
                  aria-pressed={textSize === value}
                  onClick={() => setTextSize(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="switch-row">
              <span>
                <strong>High contrast</strong>
                <small>Stronger colours and borders.</small>
              </span>
              <input type="checkbox" checked={contrast} onChange={(event) => setContrast(event.target.checked)} />
            </label>
          </section>

          <section className="guide-section guide-section--calm">
            <h3>Need a hand?</h3>
            <p>You can always stop at the review screen. Nothing is ordered until you press the final confirm button.</p>
            <Button size="lg" iconAfter="arrowRight" onClick={onStart}>Start a guided request</Button>
          </section>
        </div>
      </aside>
    </div>
  )
}
