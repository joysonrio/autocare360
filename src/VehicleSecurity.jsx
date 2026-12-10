import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'

import { useState, useEffect } from 'react'
import './VehicleSecurity.css'

const initialForm = {
  vehicle: '',
  location: '',
  event: 'Parking Record',
  status: 'Pending',
  notes: ''
}

function VehicleSecurity({ vehicles = [], accountName }) {
  const storageKey = moduleStorageKey('autocare_security', accountName)
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const [history, setHistory] = useState(() => {
    try {
      const data = JSON.parse(
        localStorage.getItem(storageKey) || '[]'
      )
      return Array.isArray(data) ? data : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(history)
      )
    } catch {
      setError('Unable to save security records.')
    }
  }, [history, storageKey])

  const handleChange = (e) => {
    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }))
    setError('')
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
    setError('')
  }

  const saveRecord = (e) => {
    e.preventDefault()

    const vehicle = vehicles.find(
      item => item.number === form.vehicle
    )

    if (!vehicle || !form.location.trim()) {
      setError('Select a vehicle and enter a location.')
      return
    }

    const oldRecord = history.find(
      item => item.id === editingId
    )

    const record = {
      id: editingId || crypto.randomUUID(),
      reference: oldRecord?.reference ||
        'CG-' + crypto.randomUUID().slice(0, 8),
      vehicleNumber: vehicle.number,
      vehicleName: vehicle.name,
      location: form.location.trim(),
      event: form.event,
      status: form.status,
      notes: form.notes,
      date: new Date().toLocaleString('en-IN')
    }

    if (editingId) {
      setHistory(previous =>
        previous.map(item =>
          item.id === editingId ? record : item
        )
      )
    } else {
      setHistory(previous => [
        record,
        ...previous
      ])
    }

    resetForm()
  }

  const editRecord = (item) => {
    setEditingId(item.id)

    setForm({
      vehicle: item.vehicleNumber,
      location: item.location,
      event: item.event,
      status: item.status,
      notes: item.notes
    })

    setError('')

    document.querySelector('.vs-form')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })
  }

  const deleteRecord = (id) => {
    if (window.confirm('Delete this security record?')) {
      setHistory(previous =>
        previous.filter(item => item.id !== id)
      )

      if (editingId === id) {
        resetForm()
      }
    }
  }

  const pending = history.filter(
    item => item.status === 'Pending'
  ).length

  const reviewed = history.filter(
    item => item.status === 'Reviewed'
  ).length

  const stats = [
    {
      title: 'Registered Vehicles',
      value: vehicles.length,
      icon: 'car',
      color: 'blue'
    },
    {
      title: 'Total Security Records',
      value: history.length,
      icon: 'shield',
      color: 'purple'
    },
    {
      title: 'Pending Records',
      value: pending,
      icon: 'bell',
      color: 'orange'
    },
    {
      title: 'Reviewed Records',
      value: reviewed,
      icon: 'check',
      color: 'green'
    }
  ]

  return (
    <div className="vs-page">

      <header className="vs-header">
        <div>
          <h1 className="icon-heading"><Icon name="shield" /> Smart Vehicle Security</h1>
          <p>Vehicle security and incident management</p>
        </div>

        <button
          className="vs-primary"
          onClick={resetForm}
        >
          <Icon name="plus" /> New Record
        </button>
      </header>

      <div className="vs-notice">
        Prototype Mode: Records and alerts are manually
        entered. Live GPS tracking, automatic theft
        detection and emergency notifications are
        not connected.
      </div>

      <section className="vs-stats">
        {stats.map(item => (
          <div
            className="vs-stat-card"
            key={item.title}
          >
            <div className={`vs-icon ${item.color}`}>
              <Icon name={item.icon} />
            </div>

            <p>{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}
      </section>

      <section className="vs-panel vs-form">

        <h2>
          {editingId
            ? 'Edit Security Record'
            : 'Add Security Record'}
        </h2>

        <p className="vs-muted">
          Enter vehicle and incident information
        </p>

        <form onSubmit={saveRecord}>

          <div className="vs-form-grid">

            <div>
              <label>Select Vehicle</label>

              <select
                name="vehicle"
                value={form.vehicle}
                onChange={handleChange}
                required
              >
                <option value="">
                  -- Select Vehicle --
                </option>

                {vehicles.map(vehicle => (
                  <option
                    key={vehicle.number}
                    value={vehicle.number}
                  >
                    {vehicle.name} - {vehicle.number}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Parking Location (Manual)</label>

              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Example: College Parking"
                required
              />
            </div>

            <div>
              <label>Security Event</label>

              <select
                name="event"
                value={form.event}
                onChange={handleChange}
              >
                <option>Parking Record</option>
                <option>Simulated Theft Alert</option>
                <option>Simulated Unauthorized Access</option>
                <option>Simulated Movement Alert</option>
                <option>General Security Check</option>
              </select>
            </div>

            <div>
              <label>Review Status</label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option>Pending</option>
                <option>Reviewed</option>
              </select>
            </div>

            <div className="vs-full">
              <label>Additional Notes</label>

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Enter additional information"
                rows="4"
              />
            </div>

          </div>

          {error && (
            <div className="vs-error" role="alert">
              {error}
            </div>
          )}

          {vehicles.length === 0 && (
            <p className="vs-muted">
              Add a vehicle in My Vehicles first.
            </p>
          )}

          <div className="vs-form-actions">

            <button
              type="submit"
              className="vs-primary"
              disabled={vehicles.length === 0}
            >
              {editingId
                ? <><Icon name="save" /> Update Record</>
                : <><Icon name="shield" /> Save Security Record</>}
            </button>

            {editingId && (
              <button
                type="button"
                className="vs-cancel"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

          </div>

        </form>

      </section>

      <section className="vs-panel">

        <h2>Latest Security Record</h2>

        {history.length > 0 ? (

          <div className="vs-latest">

            <div className="vs-location-icon"><Icon name="pin" /></div>

            <div>
              <h3>{history[0].vehicleName}</h3>

              <p>
                Vehicle Number: {history[0].vehicleNumber}
              </p>

              <p>
                Recorded Location: {history[0].location}
              </p>

              <p>Event: {history[0].event}</p>

              <p>Date: {history[0].date}</p>

              <span className={
                history[0].status === 'Reviewed'
                  ? 'vs-reviewed'
                  : 'vs-pending'
              }>
                {history[0].status}
              </span>
            </div>

          </div>

        ) : (
          <p className="vs-muted">
            No security records available.
          </p>
        )}

      </section>

      <section className="vs-panel">

        <h2>Security Incident History</h2>

        <p className="vs-muted">
          Manage previously saved security records
        </p>

        {history.length === 0 ? (

          <div className="vs-empty">
            <span><Icon name="shield" /></span>
            <h3>No Security Records</h3>
            <p>Add your first security record.</p>
          </div>

        ) : (

          <div className="vs-table-wrap">

            <table className="vs-table">

              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Vehicle</th>
                  <th>Location</th>
                  <th>Event</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {history.map(item => (

                  <tr key={item.id}>

                    <td>{item.reference}</td>

                    <td>
                      <strong>{item.vehicleName}</strong>
                      <small>{item.vehicleNumber}</small>
                    </td>

                    <td>{item.location}</td>

                    <td>{item.event}</td>

                    <td>
                      <span className={
                        item.status === 'Reviewed'
                          ? 'vs-reviewed'
                          : 'vs-pending'
                      }>
                        {item.status}
                      </span>
                    </td>

                    <td>{item.date}</td>

                    <td>
                      <div className="vs-actions">

                        <button
                          className="vs-edit"
                          onClick={() => editRecord(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="vs-delete"
                          onClick={() => deleteRecord(item.id)}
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

      </section>

    </div>
  )
}

export default VehicleSecurity
