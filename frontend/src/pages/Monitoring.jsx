import { useEffect, useState } from 'react'
import { api } from '../api'
import { friendlyStatus } from '../constants'
import { Badge, Button, EmptyState, LoadingPanel, useToast } from '../components/ui'

export default function Monitoring() {
  const notify = useToast()
  const [runs, setRuns] = useState(null)
  const [error, setError] = useState('')
  const [trace, setTrace] = useState({})

  useEffect(() => {
    api('/runs').then(setRuns).catch((err) => setError(err.message))
  }, [])

  async function findTrace(run) {
    setTrace((current) => ({ ...current, [run.id]: { loading: true } }))
    try {
      const data = await api(`/runs/${run.id}/trace`)
      setTrace((current) => ({ ...current, [run.id]: data }))
      if (!data.url) notify(data.status, 'info')
    } catch (err) {
      notify(err.message, 'danger')
      setTrace((current) => ({ ...current, [run.id]: null }))
    }
  }

  if (error) {
    return (
      <div className="page">
        <EmptyState title="Activity could not load" message={error} action={<Button onClick={() => window.location.reload()}>Try again</Button>} />
      </div>
    )
  }

  if (runs === null) {
    return (
      <div className="page">
        <LoadingPanel title="Loading activity" message="Collecting this session’s agent runs." />
      </div>
    )
  }

  const successful = runs.filter((run) => run.status === 'success').length
  const failed = runs.filter((run) => run.status === 'error').length
  const rejected = runs.filter((run) => run.status === 'rejected').length
  const averageSteps = runs.length ? (runs.reduce((sum, run) => sum + (run.steps || 0), 0) / runs.length).toFixed(1) : '0'

  return (
    <div className="page">
      <div className="page-intro">
        <div>
          <p className="eyebrow">Agent activity</p>
          <h1>What the assistant did.</h1>
          <p className="lead">A quiet technical record for this browser session. You do not need this page to shop.</p>
        </div>
      </div>

      <div className="stat-grid">
        <article className="stat"><span>Requests</span><strong>{runs.length}</strong></article>
        <article className="stat"><span>Completed</span><strong>{successful}</strong></article>
        <article className="stat"><span>Cancelled</span><strong>{rejected}</strong></article>
        <article className="stat"><span>Errors</span><strong>{failed}</strong></article>
        <article className="stat"><span>Average steps</span><strong>{averageSteps}</strong></article>
      </div>

      {runs.length === 0 ? (
        <EmptyState
          title="No activity yet"
          message="Your requests will appear here after you use the assistant."
          action={<Button onClick={() => { window.location.hash = '#/assistant' }}>Find a product</Button>}
        />
      ) : (
        <div className="run-list">
          {runs.map((run) => (
            <article key={run.id} className="card run-card">
              <div className="run-card__head">
                <div>
                  <p className="eyebrow">Run</p>
                  <h2>{run.id.slice(0, 10)}…</h2>
                </div>
                <Badge tone={run.status === 'success' ? 'success' : run.status === 'error' ? 'danger' : run.status === 'rejected' ? 'neutral' : 'info'}>
                  {friendlyStatus(run.status)}
                </Badge>
              </div>
              <dl className="summary-list summary-list--compact">
                <div><dt>Steps</dt><dd>{run.steps} / 12</dd></div>
                <div><dt>Stopping reason</dt><dd>{friendlyStatus(run.stop_reason) || 'None recorded'}</dd></div>
                <div><dt>Latency</dt><dd>{run.latency == null ? 'Not recorded' : `${run.latency.toFixed(2)} s`}</dd></div>
                <div><dt>Tokens</dt><dd>{run.tokens ?? 0}</dd></div>
                <div><dt>Estimated cost</dt><dd>{run.estimated_cost == null ? 'Unknown' : `${run.estimated_cost} USD`}</dd></div>
              </dl>
              <div className="run-card__actions">
                <details>
                  <summary>Technical trajectory</summary>
                  <pre>{JSON.stringify(run.trajectory, null, 2)}</pre>
                </details>
                <Button size="sm" variant="secondary" icon="external" onClick={() => findTrace(run)}>
                  {trace[run.id]?.loading ? 'Looking…' : 'Trace link'}
                </Button>
                {trace[run.id]?.url ? (
                  <a className="text-link" href={trace[run.id].url} target="_blank" rel="noreferrer">Open trace</a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="notice notice--info">
        Cost is unknown unless token pricing is configured. Offline evaluation uses no model tokens.
      </p>
    </div>
  )
}
