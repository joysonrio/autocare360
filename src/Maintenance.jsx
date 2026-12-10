import Icon from './Icon'

import { useState, useEffect } from 'react'
import './Maintenance.css'

function Maintenance({ vehicles = [], api }) {
  const [showForm, setShowForm] = useState(false)
  const [busy, setBusy] = useState(Boolean(api))
  const [error, setError] = useState('')

  const [records, setRecords] = useState(() => {
    if (api) return []
    try {
      return JSON.parse(
        localStorage.getItem('maintenanceRecords') || '[]'
      )
    } catch {
      return []
    }
  })

  const [form, setForm] = useState({
    vehicle: '',
    service: '',
    date: '',
    cost: '',
    nextDate: '',
    status: 'Pending',
  })

  useEffect(() => {
    if (api) return
    localStorage.setItem(
      'maintenanceRecords',
      JSON.stringify(records)
    )
  }, [api, records])

  useEffect(() => {
    if (!api) return
    let active = true
    api.call('maintenance').then(result => {
      if (active) setRecords(result)
    }).catch(failure => {
      if (active) setError(failure.message)
    }).finally(() => {
      if (active) setBusy(false)
    })
    return () => { active = false }
  }, [api])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const addRecord = async (e) => {
    e.preventDefault()

    setError('')
    setBusy(true)
    try {
      const record = api
        ? await api.call('maintenance', {
          method: 'POST', body: { ...form, nextDate: form.nextDate || null },
        })
        : { ...form, id: crypto.randomUUID() }
      setRecords(current => [...current, record])
    } catch (failure) {
      setError(failure.message)
      return
    } finally {
      setBusy(false)
    }

    setForm({
      vehicle: '',
      service: '',
      date: '',
      cost: '',
      nextDate: '',
      status: 'Pending',
    })

    setShowForm(false)
  }

  const updateRecord = async (id, remove) => {
    if (busy || (remove && !window.confirm('Delete this maintenance record?'))) return
    setError('')
    setBusy(true)
    try {
      const options = remove ? { method: 'DELETE' } : { method: 'PATCH', body: { status: 'Completed' } }
      const saved = api ? await api.call(`maintenance/${id}`, options) : null
      setRecords(current => remove
        ? current.filter(record => record.id !== id)
        : current.map(record => record.id === id ? saved ?? { ...record, status: 'Completed' } : record)
      )
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  const completed = records.filter(
    (record) => record.status === 'Completed'
  ).length

  const pending = records.filter(
    (record) => record.status === 'Pending'
  ).length

  const totalCost = records.reduce(
    (total, record) => total + Number(record.cost),
    0
  )

  return (
    <div className="maintenance-page">

      <div className="maintenance-heading">
        <div>
          <h1 className="icon-heading"><Icon name="tool" /> Maintenance Management</h1>
          <p>Manage and monitor your vehicle service records</p>
        </div>

        <button
          className="mt-primary"
          onClick={() => setShowForm(true)}
        >
          <Icon name="plus" /> Add Maintenance
        </button>
      </div>

      <div className="mt-stats">

        <div className="mt-card">
          <span className="mt-icon mt-blue"><Icon name="tool" /></span>
          <p>Total Services</p>
          <h2>{records.length}</h2>
        </div>

        <div className="mt-card">
          <span className="mt-icon mt-green"><Icon name="check" /></span>
          <p>Completed</p>
          <h2>{completed}</h2>
        </div>

        <div className="mt-card">
          <span className="mt-icon mt-orange"><Icon name="hourglass" /></span>
          <p>Pending Services</p>
          <h2>{pending}</h2>
        </div>

        <div className="mt-card">
          <span className="mt-icon mt-purple"><Icon name="wallet" /></span>
          <p>Total Recorded Cost</p>
          <h2>₹{totalCost.toLocaleString('en-IN')}</h2>
        </div>

      </div>

      <div className="mt-table-panel">
        {error && !showForm && <p role="alert">{error}</p>}
        <h2>Service History</h2>
        <p>View and manage maintenance records</p>

        {records.length === 0 ? (
          <div className="mt-empty">
            <span><Icon name="tool" /></span>
            <h3>No Maintenance Records</h3>
            <p>Add your first vehicle service record.</p>

            <button
              className="mt-primary"
              onClick={() => setShowForm(true)}
            >
              <Icon name="plus" /> Add Maintenance
            </button>
          </div>
        ) : (
          <div className="mt-table-scroll">
            <table className="mt-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Service Type</th>
                  <th>Service Date</th>
                  <th>Cost</th>
                  <th>Next Service</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.vehicleLabel ?? record.vehicle}</td>
                    <td>{record.service}</td>
                    <td>{record.date}</td>
                    <td>₹{record.cost}</td>
                    <td>{record.nextDate || 'Not scheduled'}</td>

                    <td>
                      <span
                        className={
                          record.status === 'Completed'
                            ? 'mt-completed'
                            : 'mt-pending'
                        }
                      >
                        {record.status}
                      </span>
                    </td>

                    <td>
                      <div className="mt-actions">

                        {record.status === 'Pending' && (
                          <button
                            className="mt-done"
                            onClick={() =>
                              updateRecord(record.id, false)
                            }
                          >
                            Complete
                          </button>
                        )}

                        <button
                          className="mt-delete"
                          onClick={() =>
                            updateRecord(record.id, true)
                          }
                        >
                          Delete
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="mt-overlay">
          <div className="mt-modal">

            <div className="mt-modal-header">
              <h2><Icon name="tool" /> Add Maintenance</h2>

              <button
                className="mt-close" aria-label="Close dialog"
                onClick={() => setShowForm(false)}
              >
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={addRecord}>
              {error && <p role="alert">{error}</p>}

              <label>Select Vehicle</label>

              <select
                name="vehicle"
                value={form.vehicle}
                onChange={handleChange}
                required
              >
                <option value="">Select a vehicle</option>

                {vehicles.map((vehicle, index) => (
                  <option
                    key={index}
                    value={api ? vehicle.id : `${vehicle.name} - ${vehicle.number}`}
                  >
                    {vehicle.name} - {vehicle.number}
                  </option>
                ))}
              </select>

              {vehicles.length === 0 && (
                <p>Please add a vehicle from the dashboard first.</p>
              )}

              <label>Service Type</label>

              <select
                name="service"
                value={form.service}
                onChange={handleChange}
                required
              >
                <option value="">Select Service</option>
                <option>Engine Oil Replacement</option>
                <option>General Service</option>
                <option>Tyre Replacement</option>
                <option>Battery Replacement</option>
                <option>Brake Inspection</option>
                <option>Wheel Alignment</option>
                <option>AC Service</option>
                <option>EV Battery Inspection</option>
                <option>Other Repair</option>
              </select>

              <label>Service Date</label>

              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />

              <label>Service Cost (₹)</label>

              <input
                type="number"
                name="cost"
                min="0"
                step="0.01"
                value={form.cost}
                onChange={handleChange}
                placeholder="Example: 2500"
                required
              />

              <label>Next Service Date</label>

              <input
                type="date"
                name="nextDate"
                min={form.date}
                value={form.nextDate}
                onChange={handleChange}
              />

              <label>Service Status</label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option>Pending</option>
                <option>Completed</option>
              </select>

              <div className="mt-modal-actions">
                <button
                  type="button"
                  className="mt-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="mt-primary"
                  disabled={vehicles.length === 0}
                >
                  Save Record
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Maintenance
