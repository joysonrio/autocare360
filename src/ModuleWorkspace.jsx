import Icon from './Icon'
import { useEffect, useState } from 'react'
import './ModuleWorkspace.css'

import { moduleDefinitions } from './moduleDefinitions'

export default function ModuleWorkspace({ module, vehicles, api }) {
  const { title, description, action, fields, icon } = moduleDefinitions[module]
  const endpoint = 'modules/' + module
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(Boolean(api))
  const [busy, setBusy] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!api) return
    let ignore = false
    api.call(endpoint).then(data => {
      if (!ignore) setRecords(current => [...current, ...data.records.filter(record =>
        !current.some(item => item.id === record.id))].slice(0, 100))
    }).catch(failure => {
      if (!ignore) setLoadError(failure.message)
    }).finally(() => {
      if (!ignore) setLoading(false)
    })
    return () => { ignore = true }
  }, [api, endpoint])

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const { vehicle, ...inputs } = Object.fromEntries(new FormData(form))
    setError('')
    setBusy(true)
    try {
      const saved = await api.call(endpoint, { method: 'POST', body: { vehicle, inputs } })
      setRecords(current => [saved, ...current.filter(record => record.id !== saved.id)].slice(0, 100))
      form.reset()
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="module-workspace">
      <header className="page-header">
        <div><h1 className="icon-heading"><Icon name={icon} /> {title}</h1><p>{description}</p></div>
      </header>
      {!api ? <p className="panel">Sign in to use this module.</p> : (
        <div className="module-workspace-grid">
          <section className="panel">
            <h2>{action}</h2>
            {vehicles.length ? (
              <form onSubmit={submit}>
                <label>
                  Vehicle
                  <select name="vehicle" defaultValue="" required>
                    <option value="" disabled>Select a vehicle</option>
                    {vehicles.map(vehicle => <option key={vehicle.id} value={vehicle.id}>{vehicle.name} · {vehicle.number}</option>)}
                  </select>
                </label>
                {fields.map(([name, label, type, props]) => (
                  <label key={name}>{label}<input name={name} type={type} {...props} required /></label>
                ))}
                {error && <p role="alert">{error}</p>}
                <button className="ac-primary" disabled={busy}>{busy ? 'Saving…' : action}</button>
              </form>
            ) : <p>Add a vehicle in My Vehicles to get started.</p>}
          </section>
          <section className="panel" aria-live="polite">
            <h2><Icon name="clock" /> Recent activity</h2>
            {loading && <p>Loading activity…</p>}
            {loadError && <p role="alert">{loadError}</p>}
            {!loading && !loadError && !records.length && <p>No records yet.</p>}
            {records.map(record => (
              <article key={record.id} className="module-record">
                <header><strong>{record.vehicleLabel}</strong><time dateTime={record.created_at}>{new Date(record.created_at).toLocaleString()}</time></header>
                <dl>
                  {fields.map(([name, label]) => <div key={name}><dt>{label}</dt><dd>{record.inputs[name]}</dd></div>)}
                  {Object.entries(record.result).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
              </article>
            ))}
          </section>
        </div>
      )}
    </div>
  )
}
