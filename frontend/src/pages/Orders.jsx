import { useEffect, useState } from 'react'
import { api } from '../api'
import { friendlyStatus, money, STATUS_TONE } from '../constants'
import { Badge, Button, EmptyState, LoadingPanel, useToast } from '../components/ui'

function formatDate(value) {
  if (!value) return 'Date not available'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function Orders({ onNavigate }) {
  const notify = useToast()
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)

  function load() {
    api('/orders')
      .then(setOrders)
      .catch((err) => setError(err.message))
  }

  useEffect(load, [])

  async function retry(order) {
    setBusy(order.id)
    try {
      await api(`/orders/${order.id}/retry-email`, { method: 'POST' })
      notify('Email retry requested.', 'success')
      setOrders((current) => current.map((item) => item.id === order.id ? { ...item, email_status: 'sending' } : item))
    } catch (err) {
      notify(err.message, 'danger')
    } finally {
      setBusy(null)
    }
  }

  if (error) {
    return (
      <div className="page">
        <EmptyState title="Orders could not load" message={error} action={<Button onClick={() => window.location.reload()}>Try again</Button>} />
      </div>
    )
  }

  if (orders === null) {
    return (
      <div className="page">
        <LoadingPanel title="Loading your orders" message="Looking up this browser session." />
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-intro">
        <div>
          <p className="eyebrow">Purchase orders</p>
          <h1>Your confirmed practice orders.</h1>
          <p className="lead">These records belong to this browser session. No payment was taken.</p>
        </div>
        <Button variant="secondary" icon="grid" onClick={() => onNavigate('catalog')}>Browse products</Button>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          message="When you review and confirm a product, the practice order will appear here."
          action={<Button onClick={() => onNavigate('assistant')}>Find a product</Button>}
        />
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <article key={order.id} className="card order-card">
              <div className="order-card__head">
                <div>
                  <p className="eyebrow">Reference</p>
                  <h2>{order.reference}</h2>
                  <p className="small-note">{formatDate(order.created_at)}</p>
                </div>
                <div className="order-card__right">
                  <p className="order-card__total">{money(order.total)}</p>
                  <Badge tone={STATUS_TONE[order.status] || 'success'} icon="checkCircle">
                    {friendlyStatus(order.status)}
                  </Badge>
                </div>
              </div>

              <table className="order-table">
                <caption className="sr-only">Items in order {order.reference}</caption>
                <thead>
                  <tr><th scope="col">Item</th><th scope="col">Supplier</th><th scope="col">Qty</th><th scope="col">Subtotal</th></tr>
                </thead>
                <tbody>
                  {order.items.map((item, index) => (
                    <tr key={`${item.name}-${index}`}>
                      <td>{item.name}</td>
                      <td>{item.supplier}</td>
                      <td>{item.quantity}</td>
                      <td>{money(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="order-card__foot">
                <div className="email-status">
                  <span>Confirmation email</span>
                  <Badge tone={order.email_status === 'sent' ? 'success' : order.email_status === 'failed' ? 'danger' : 'warning'} icon="mail">
                    {friendlyStatus(order.email_status)}
                  </Badge>
                </div>
                {['failed', 'pending'].includes(order.email_status) ? (
                  <Button size="sm" variant="secondary" icon="refresh" disabled={busy === order.id} onClick={() => retry(order)}>
                    {busy === order.id ? 'Retrying…' : 'Retry email'}
                  </Button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="notice notice--info">
        Sandbox orders are internal practice records. No retailer checkout or payment exists.
      </p>
    </div>
  )
}
