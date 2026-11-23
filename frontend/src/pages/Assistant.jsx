import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api'
import {
  BUDGET_PRESETS,
  CATEGORIES,
  CATEGORY_BY_ID,
  categoryLabel,
  friendlyStatus,
  money,
} from '../constants'
import { RecommendationCard } from '../components/product'
import {
  Badge,
  Button,
  EmptyState,
  Field,
  LoadingPanel,
  Modal,
  ProgressSteps,
  QuantityStepper,
  SectionHeading,
  useToast,
} from '../components/ui'

const IT_CATEGORIES = ['laptop', 'desktop', 'tablet']
const USE_OPTIONS = [
  ['general', 'Everyday use'],
  ['programming', 'Programming'],
  ['machine_learning', 'Machine learning'],
  ['gaming', 'Gaming'],
  ['study', 'Study'],
  ['video_editing', 'Video editing'],
]

function initialForm(prefill = {}) {
  const source = prefill || {}
  return {
    category: source.category || 'refrigerator',
    budget: source.budget ? String(source.budget) : '3000',
    quantity: 1,
    email: 'student@example.com',
    brands: '',
    preferred: '',
    minRam: '',
    minStorage: '',
    processor: '',
    use: ['general'],
  }
}

function splitList(value) {
  return value.split(',').map((item) => item.trim()).filter(Boolean)
}

export default function Assistant({ prefill, onNavigate }) {
  const notify = useToast()
  const [mode, setMode] = useState('guided')
  const [form, setForm] = useState(() => initialForm(prefill || {}))
  const [chat, setChat] = useState('')
  const [result, setResult] = useState(null)
  const [order, setOrder] = useState(null)
  const [chosen, setChosen] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [proposal, setProposal] = useState(null)
  const [proposalOpen, setProposalOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const resultsRef = useRef(null)

  useEffect(() => {
    if (!prefill?.nonce) return
    setForm((current) => ({
      ...current,
      category: prefill.category || current.category,
      budget: prefill.budget ? String(prefill.budget) : current.budget,
    }))
    setMode('guided')
  }, [prefill])

  const selectedCategory = CATEGORY_BY_ID[form.category]
  const isIT = IT_CATEGORIES.includes(form.category)
  const currentStep = order ? 2 : proposal ? 1 : 0
  const recommendations = result?.selection?.recommendations || []
  const requirements = result?.requirements || null

  const total = useMemo(() => {
    if (!chosen) return 0
    return Number(chosen.price_tnd) * quantity
  }, [chosen, quantity])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function handleResult(data) {
    setResult(data)
    setError('')
    if (data.order) setOrder(data.order)
    if (data.proposal) setProposal(data.proposal)
    if (data.selection) {
      window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
    }
  }

  async function submitGuided(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const requirements = {
        category: form.category,
        quantity: Number(form.quantity),
        budget: String(form.budget),
        brands: splitList(form.brands),
        preferred_brands: splitList(form.preferred),
        intended_use: form.use,
        priorities: [],
        soft_preferences: [],
      }
      if (isIT) {
        if (form.minRam) requirements.min_ram = Number(form.minRam)
        if (form.minStorage) requirements.min_storage = Number(form.minStorage)
        if (form.processor.trim()) requirements.processor = form.processor.trim()
      }
      const data = await api('/structured-request', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, requirements }),
      })
      handleResult(data)
    } catch (err) {
      setError(err.message)
      notify(err.message, 'danger')
    } finally {
      setBusy(false)
    }
  }

  async function submitChat(event) {
    event.preventDefault()
    if (!chat.trim()) return
    setBusy(true)
    setError('')
    try {
      const data = await api('/chat', {
        method: 'POST',
        body: JSON.stringify({ message: chat.trim(), email: form.email }),
      })
      handleResult(data)
      setChat('')
    } catch (err) {
      setError(err.message)
      notify(err.message, 'danger')
    } finally {
      setBusy(false)
    }
  }

  async function chooseOffer(offer) {
    setChosen(offer)
    setQuantity(requirements?.quantity || 1)
    setReviewOpen(true)
  }

  async function confirmChoice() {
    if (!chosen || !result?.selection?.id) return
    setBusy(true)
    try {
      const data = await api(`/runs/${result.thread_id}/selection`, {
        method: 'POST',
        body: JSON.stringify({
          selection_id: result.selection.id,
          offer_id: chosen.id,
          quantity,
        }),
      })
      setResult(data)
      setReviewOpen(false)
      if (data.proposal) {
        setProposal(data.proposal)
        setProposalOpen(true)
      } else if (data.status === 'rejected') {
        notify('This request was cancelled. No order was created.', 'info')
      } else {
        notify('Choice saved. Review the summary before confirming.', 'success')
      }
    } catch (err) {
      notify(err.message, 'danger')
    } finally {
      setBusy(false)
    }
  }

  async function sendApproval(approve) {
    if (!proposal?.id || !result?.thread_id) return
    setBusy(true)
    try {
      const data = await api(`/runs/${result.thread_id}/approval`, {
        method: 'POST',
        body: JSON.stringify({
          proposal_id: proposal.id,
          proposal_hash: proposal.hash,
          approve,
        }),
      })
      setResult(data)
      setProposalOpen(false)
      if (approve && data.order) {
        setOrder(data.order)
        notify('Sandbox order created. No payment was taken.', 'success')
      } else {
        notify('Request cancelled. No order was created.', 'info')
      }
    } catch (err) {
      notify(err.message, 'danger')
    } finally {
      setBusy(false)
    }
  }

  function startOver() {
    setResult(null)
    setOrder(null)
    setProposal(null)
    setChosen(null)
    setReviewOpen(false)
    setProposalOpen(false)
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const statusMessage = result?.explanation || result?.stop_reason

  return (
    <div className="page page--assistant">
      <div className="page-intro">
        <div>
          <p className="eyebrow">Guided request</p>
          <h1>Let’s find the right product.</h1>
          <p className="lead">Answer a few simple questions. You can stop and review at any time.</p>
        </div>
        <div className="page-intro__help">
          <Badge tone="info" icon="shield">Two separate confirmations</Badge>
        </div>
      </div>

      <ProgressSteps steps={['Tell us what you need', 'Review the choice', 'Confirm the order']} current={currentStep} />

      <div className="assistant-layout">
        <section className="card request-card" aria-labelledby="request-title">
          <div className="mode-switch" role="group" aria-label="How would you like to ask?">
            <button type="button" className={mode === 'guided' ? 'is-active' : ''} aria-pressed={mode === 'guided'} onClick={() => setMode('guided')}>
              Guided form
            </button>
            <button type="button" className={mode === 'chat' ? 'is-active' : ''} aria-pressed={mode === 'chat'} onClick={() => setMode('chat')}>
              Type a request
            </button>
          </div>

          {mode === 'guided' ? (
            <form onSubmit={submitGuided} className="stack">
              <h2 id="request-title">Step 1 · Tell us what you need</h2>

              <div className="category-preview">
                <img src={selectedCategory?.illustration} alt="" />
                <div>
                  <strong>{selectedCategory?.label}</strong>
                  <p>{selectedCategory?.blurb}</p>
                </div>
              </div>

              <Field label="Product category" htmlFor="category" hint="Choose the kind of product you want to compare." required>
                <select id="category" value={form.category} onChange={(event) => update('category', event.target.value)}>
                  {CATEGORIES.map((category) => (
                    <option key={category.id} value={category.id}>{category.label}</option>
                  ))}
                </select>
              </Field>

              <Field label="Total budget in TND" htmlFor="budget" hint="The most you want to spend for everything in this request." required>
                <input
                  id="budget"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  value={form.budget}
                  onChange={(event) => update('budget', event.target.value)}
                  required
                />
              </Field>
              <div className="preset-row" aria-label="Quick budget choices">
                {BUDGET_PRESETS.map((amount) => (
                  <button key={amount} type="button" className={String(form.budget) === String(amount) ? 'is-active' : ''} onClick={() => update('budget', String(amount))}>
                    {amount.toLocaleString('en-US')} TND
                  </button>
                ))}
              </div>

              <QuantityStepper value={Number(form.quantity)} onChange={(value) => update('quantity', value)} id="request-quantity" />

              <Field label="Email for the confirmation" htmlFor="email" hint="This is where a practice confirmation message would go." required>
                <input id="email" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} required />
              </Field>

              <Field label="Preferred brand (optional)" htmlFor="brand" hint="Separate more than one brand with a comma.">
                <input id="brand" type="text" placeholder="For example: Samsung, LG" value={form.preferred} onChange={(event) => update('preferred', event.target.value)} />
              </Field>

              {isIT ? (
                <details className="advanced">
                  <summary>More details for computers (optional)</summary>
                  <div className="advanced__body">
                    <Field label="Minimum RAM (GB)" htmlFor="minRam">
                      <input id="minRam" type="number" min="0" step="1" value={form.minRam} onChange={(event) => update('minRam', event.target.value)} />
                    </Field>
                    <Field label="Minimum storage (GB)" htmlFor="minStorage">
                      <input id="minStorage" type="number" min="0" step="128" value={form.minStorage} onChange={(event) => update('minStorage', event.target.value)} />
                    </Field>
                    <Field label="Processor contains" htmlFor="processor">
                      <input id="processor" type="text" placeholder="For example: i5" value={form.processor} onChange={(event) => update('processor', event.target.value)} />
                    </Field>
                    <fieldset className="check-grid">
                      <legend>What will it be used for?</legend>
                      {USE_OPTIONS.map(([value, label]) => (
                        <label key={value} className="check">
                          <input
                            type="checkbox"
                            checked={form.use.includes(value)}
                            onChange={(event) => {
                              const next = event.target.checked
                                ? [...form.use, value]
                                : form.use.filter((item) => item !== value)
                              update('use', next.length ? next : ['general'])
                            }}
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </fieldset>
                  </div>
                </details>
              ) : null}

              <Button type="submit" size="lg" iconAfter="arrowRight" disabled={busy}>
                {busy ? 'Comparing offers…' : 'Find my options'}
              </Button>
              <p className="small-note">No order is created at this step.</p>
            </form>
          ) : (
            <form onSubmit={submitChat} className="stack">
              <h2 id="request-title">Describe what you need</h2>
              <Field label="Your request" htmlFor="chat" hint="Write in English or French. Include a budget if you can." required>
                <textarea
                  id="chat"
                  rows="5"
                  value={chat}
                  onChange={(event) => setChat(event.target.value)}
                  placeholder="For example: I need a refrigerator for a family of five, budget 3500 TND."
                  required
                />
              </Field>
              <div className="example-row">
                {[
                  'A refrigerator, budget 3500 TND',
                  'A washing machine for 6 people, budget 2500 TND',
                  'A laptop for study, budget 3000 TND',
                ].map((example) => (
                  <button key={example} type="button" onClick={() => setChat(example)}>{example}</button>
                ))}
              </div>
              <Field label="Email for the confirmation" htmlFor="chat-email" required>
                <input id="chat-email" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} required />
              </Field>
              <Button type="submit" size="lg" iconAfter="arrowRight" disabled={busy}>
                {busy ? 'Thinking…' : 'Send my request'}
              </Button>
              <p className="small-note">A funded OpenAI key is needed for typed requests. The guided form works without one.</p>
            </form>
          )}
        </section>

        <aside className="card side-card" aria-labelledby="side-title">
          <h2 id="side-title">What happens next</h2>
          <ol className="mini-steps">
            <li><span>1</span><p><strong>We compare.</strong> Fresh, in-stock offers within your budget.</p></li>
            <li><span>2</span><p><strong>You choose.</strong> One option and a quantity.</p></li>
            <li><span>3</span><p><strong>You confirm.</strong> The exact product, total and email.</p></li>
          </ol>
          <div className="calm-note">
            <strong>Take your time</strong>
            <p>Recommendations stay available for 30 minutes. Choosing an option does not approve a purchase.</p>
          </div>
        </aside>
      </div>

      {busy && !result ? <LoadingPanel title="Comparing offers" message="Checking prices, stock and listed details." /> : null}

      {error ? (
        <div className="notice notice--danger" role="alert">
          <strong>We could not complete that request.</strong>
          <p>{error}</p>
        </div>
      ) : null}

      <div ref={resultsRef}>
        {result && ['clarification', 'no_feasible_offer', 'no_offer', 'rejected', 'error'].includes(result.status) ? (
          <StatusPanel result={result} message={statusMessage} onStartOver={startOver} onNavigate={onNavigate} />
        ) : null}
      </div>

      {recommendations.length && !['rejected', 'error', 'success'].includes(result?.status) ? (
        <section className="section section--results" aria-labelledby="results-title">
          <SectionHeading
            eyebrow="Step 2 · Compare"
            title={`We found ${recommendations.length} option${recommendations.length === 1 ? '' : 's'}.`}
            description={
              requirements
                ? `For ${categoryLabel(requirements.category)}, quantity ${requirements.quantity}, budget ${money(requirements.budget)}.`
                : 'Read the reasons and the trade-offs before choosing.'
            }
            action={<Button variant="ghost" icon="refresh" onClick={startOver}>Start over</Button>}
          />
          <div className="recommendation-grid" id="results-title">
            {recommendations.map((offer, index) => (
              <RecommendationCard
                key={offer.id}
                offer={offer}
                best={index === 0}
                busy={busy}
                onSelect={chooseOffer}
              />
            ))}
          </div>
          <p className="small-note">Scores compare listed facts only. They are not a performance or reliability test.</p>
        </section>
      ) : null}

      {order ? (
        <section className="success-panel" role="status" aria-live="polite">
          <div className="success-panel__mark"><span>✓</span></div>
          <div>
            <p className="eyebrow">Sandbox order created</p>
            <h2>Reference {order.reference}</h2>
            <p>Total {money(order.total)}. {order.email_status === 'sent' ? 'The practice email was accepted by the local mail service.' : `Email status: ${friendlyStatus(order.email_status)}.`}</p>
            <div className="success-panel__actions">
              <Button icon="receipt" onClick={() => onNavigate('orders')}>View my orders</Button>
              <Button variant="secondary" icon="refresh" onClick={startOver}>Start a new request</Button>
            </div>
          </div>
        </section>
      ) : null}

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        eyebrow="Step 2 · Your choice"
        title="Check the option and quantity"
        footer={
          <>
            <Button variant="ghost" onClick={() => setReviewOpen(false)}>Go back</Button>
            <Button iconAfter="arrowRight" onClick={confirmChoice} disabled={busy}>
              Continue to review
            </Button>
          </>
        }
      >
        {chosen ? (
          <div className="review-choice">
            <div className="review-choice__row">
              <img src={chosen.image_url || CATEGORY_BY_ID[chosen.category]?.illustration} alt="" />
              <div>
                <h3>{chosen.name}</h3>
                <p>{[chosen.brand, chosen.model].filter(Boolean).join(' · ')}</p>
                <p className="review-choice__price">{money(chosen.price_tnd)}</p>
              </div>
            </div>
            <QuantityStepper value={quantity} onChange={setQuantity} id="review-quantity" />
            <div className="summary-row">
              <span>Estimated total</span>
              <strong>{money(total)}</strong>
            </div>
            <p className="notice notice--info">This continues to a separate review. It does not create an order.</p>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={proposalOpen && Boolean(proposal)}
        onClose={() => setProposalOpen(false)}
        eyebrow="Step 3 · Confirm"
        title="Is this exactly what you want?"
        footer={
          <>
            <Button variant="ghost" onClick={() => sendApproval(false)} disabled={busy}>Cancel this request</Button>
            <Button icon="check" onClick={() => sendApproval(true)} disabled={busy}>
              {busy ? 'Confirming…' : 'Confirm sandbox order'}
            </Button>
          </>
        }
      >
        {proposal ? (
          <div className="proposal">
            <div className="proposal__product">
              <h3>{proposal.product_name}</h3>
              <p>Sold by {proposal.supplier}</p>
            </div>
            <dl className="summary-list">
              <div><dt>Unit price</dt><dd>{money(proposal.unit_price)}</dd></div>
              <div><dt>Quantity</dt><dd>{proposal.quantity}</dd></div>
              <div><dt>Total</dt><dd className="summary-list__total">{money(proposal.total)}</dd></div>
              <div><dt>Your budget</dt><dd>{money(proposal.budget)}</dd></div>
              <div><dt>Confirmation email</dt><dd>{proposal.email}</dd></div>
            </dl>
            <p className="notice notice--warning">
              This creates a practice order inside TechStock AI. No money is taken and no retailer is contacted.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

function StatusPanel({ result, message, onStartOver, onNavigate }) {
  if (result.status === 'clarification') {
    return (
      <div className="notice notice--warning" role="status">
        <strong>We need one more detail.</strong>
        <p>{message || 'Please choose a category and enter a budget, then try again.'}</p>
        <Button variant="secondary" onClick={onStartOver}>Adjust my request</Button>
      </div>
    )
  }
  if (result.status === 'no_feasible_offer' || result.status === 'no_offer') {
    return (
      <EmptyState
        title="No suitable offer was found"
        message="Try a higher budget, a different category, or fewer hard requirements."
        action={<Button onClick={onStartOver}>Change my request</Button>}
      />
    )
  }
  if (result.status === 'rejected') {
    return (
      <div className="notice notice--neutral" role="status">
        <strong>Request cancelled</strong>
        <p>No order was created. You can start again whenever you are ready.</p>
        <Button variant="secondary" onClick={onStartOver}>Start a new request</Button>
      </div>
    )
  }
  if (result.status === 'error') {
    return (
      <div className="notice notice--danger" role="alert">
        <strong>Something interrupted the request.</strong>
        <p>{message || 'Please try again, or use the guided form.'}</p>
        <Button variant="secondary" onClick={onStartOver}>Start again</Button>
      </div>
    )
  }
  return (
    <div className="notice notice--info" role="status">
      <strong>Status: {friendlyStatus(result.status)}</strong>
      <p>{message || 'You can continue from the options below.'}</p>
      <Button variant="ghost" onClick={() => onNavigate('help')}>Read the guide</Button>
    </div>
  )
}
