import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'

import { useState, useEffect } from 'react'
import './EVBattery.css'
import workshopPhoto from './assets/workshop.png'

const initialForm = {
  vehicle: '',
  capacity: '',
  currentCapacity: '',
  charge: '80',
  efficiency: '6',
  cycles: ''
}

function EVBattery({ vehicles = [], accountName }) {
  const storageKey = moduleStorageKey('autocare_ev_battery', accountName)
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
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
      setError('Unable to save battery history.')
    }
  }, [history, storageKey])

  const evVehicles = vehicles.filter((vehicle) =>
    ['electric', 'ev', 'electric vehicle'].includes(
      String(vehicle.fuel).trim().toLowerCase()
    )
  )

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }))

    setResult(null)
    setError('')
  }

  const analyzeBattery = (e) => {
    e.preventDefault()

    const vehicle = evVehicles.find(
      (item) => item.number === form.vehicle
    )

    const capacity = Number(form.capacity)
    const currentCapacity = Number(form.currentCapacity)
    const charge = Number(form.charge)
    const efficiency = Number(form.efficiency)
    const cycles = Number(form.cycles)

    if (
      !vehicle ||
      Object.values(form).some((value) => value === '') ||
      ![capacity, currentCapacity, charge, efficiency, cycles]
        .every(Number.isFinite) ||
      capacity <= 0 ||
      currentCapacity <= 0 ||
      currentCapacity > capacity ||
      charge < 0 ||
      charge > 100 ||
      efficiency <= 0 ||
      cycles < 0 ||
      !Number.isInteger(cycles)
    ) {
      setError('Please enter valid battery information.')
      return
    }

    const health = Math.round(
      currentCapacity / capacity * 100
    )

    const degradation = 100 - health

    const availableEnergy = Number(
      (currentCapacity * charge / 100).toFixed(2)
    )

    const estimatedRange = Math.round(
      availableEnergy * efficiency
    )

    let status = 'High Capacity Retention'

    if (health < 80) {
      status = 'Reduced Capacity Retention'
    } else if (health < 90) {
      status = 'Moderate Capacity Retention'
    }

    const record = {
      id: crypto.randomUUID(),
reference: 'EV-' + crypto.randomUUID().slice(0, 8),
      vehicleName: vehicle.name,
      vehicleNumber: vehicle.number,
      capacity,
      currentCapacity,
      charge,
      efficiency,
      cycles,
      health,
      degradation,
      availableEnergy,
      estimatedRange,
      status,
      date: new Date().toLocaleString('en-IN')
    }

    setResult(record)

    setHistory((previous) => [
      record,
      ...previous
    ])

    setError('')
  }
const editHistory = (item) => {
  setEditingId(item.id)

  setForm({
    vehicle: item.vehicleNumber,
    capacity: item.capacity,
    currentCapacity: item.currentCapacity,
    charge: item.charge,
    efficiency: item.efficiency,
    cycles: item.cycles
  })

  setResult(null)
  setError('')

  document.querySelector('.ev-form-grid')
    ?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    })
}
 const resetForm = () => {
  setForm(initialForm)
  setResult(null)
  setError('')
  setEditingId(null)
}

  const deleteHistory = (id) => {
    if (window.confirm('Delete this battery record?')) {
      setHistory((previous) =>
        previous.filter((item) => item.id !== id)
      )

      if (result?.id === id) {
        setResult(null)
      }
    }
  }

  const averageHealth = history.length
    ? Math.round(
        history.reduce(
          (sum, item) => sum + item.health,
          0
        ) / history.length
      )
    : null

  const stats = [
    {
      title: 'Registered EVs',
      value: evVehicles.length,
      icon: 'car',
      color: 'blue'
    },
    {
      title: 'Average Battery SOH',
      value: averageHealth === null
        ? '--'
        : `${averageHealth}%`,
      icon: 'battery',
      color: 'green'
    },
    {
      title: 'Battery Records',
      value: history.length,
      icon: 'chart',
      color: 'purple'
    },
    {
      title: 'Latest Estimated Range',
      value: history.length
        ? `${history[0].estimatedRange} km`
        : '--',
      icon: 'bolt',
      color: 'orange'
    }
  ]

  return (
    <div className="ev-page">

      <header className="ev-header">
        <div>
          <h1 className="icon-heading"><Icon name="battery" /> EV Battery Health Monitoring</h1>
          <p>Electric vehicle battery analytics system</p>
        </div>

        <button
          className="ev-primary"
          onClick={resetForm}
        >
          <Icon name="plus" /> New Analysis
        </button>
      </header>

      <div className="ev-notice">
        Prototype Mode: This module calculates estimates
        from manually entered battery information.
        It is not connected to a real Battery Management
        System (BMS) and cannot certify battery safety.
        Use manufacturer or authorized service reports
        as the input source.
      </div>

      <section className="ev-stats">

        {stats.map((item) => (
          <div
            className="ev-stat-card"
            key={item.title}
          >
            <div className={`ev-icon ${item.color}`}>
              <Icon name={item.icon} />
            </div>

            <p>{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}

      </section>

      <div className="module-layout">
        <div className="module-workspace">
          <section className="ev-panel">

            <h2>Battery Health Analysis</h2>

            <p className="ev-muted">
              Enter battery information from an EV report
              or use sample values for demonstration.
            </p>

            <form onSubmit={analyzeBattery}>

              <div className="ev-form-grid">

                <div className="ev-full">

                  <label>Select Electric Vehicle</label>

                  <select
                    name="vehicle"
                    value={form.vehicle}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      -- Select Electric Vehicle --
                    </option>

                    {evVehicles.map((vehicle) => (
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

                  <label>Original Battery Capacity (kWh)</label>

                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    placeholder="Example: 40"
                    min="0.01"
                    step="0.01"
                    required
                  />

                </div>

                <div>

                  <label>Current Full Capacity (kWh)</label>

                  <input
                    type="number"
                    name="currentCapacity"
                    value={form.currentCapacity}
                    onChange={handleChange}
                    placeholder="Example: 36"
                    min="0.01"
                    step="0.01"
                    required
                  />

                </div>

                <div>

                  <label>Current Charge Level (%)</label>

                  <input
                    type="number"
                    name="charge"
                    value={form.charge}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    step="0.1"
                    required
                  />

                </div>

                <div>

                  <label>Energy Efficiency (km/kWh)</label>

                  <input
                    type="number"
                    name="efficiency"
                    value={form.efficiency}
                    onChange={handleChange}
                    min="0.1"
                    step="0.1"
                    required
                  />

                </div>

                <div>

                  <label>Battery Charge Cycles</label>

                  <input
                    type="number"
                    name="cycles"
                    value={form.cycles}
                    onChange={handleChange}
                    placeholder="Example: 350"
                    min="0"
                    step="1"
                    required
                  />

                </div>

              </div>

              {error && (
                <div className="ev-error" role="alert">
                  {error}
                </div>
              )}

              {evVehicles.length === 0 && (
                <div className="ev-notice">
                  No electric vehicles found.
                  Add an electric vehicle in My Vehicles first.
                </div>
              )}

              <button
                type="submit"
                className="ev-primary ev-analyze"
                disabled={evVehicles.length === 0}
              >
                <Icon name="bolt" /> Analyze Battery Health
              </button>

            </form>

          </section>

          {result && (

            <section className="ev-panel">

              <h2>Battery Analysis Result</h2>

              <p className="ev-muted">
                {result.vehicleName} - {result.reference}
              </p>

              <div className="ev-result-grid">

                <div className="ev-battery-card">

                  <h3>Battery State of Health</h3>

                  <div
                    className="ev-donut"
                    style={{
                      background: `conic-gradient(
                        #16a34a 0% ${result.health}%,
                        #e2e8f0 ${result.health}% 100%
                      )`
                    }}
                  >
                    <div className="ev-donut-centre">

                      <strong>{result.health}%</strong>

                      <small>SOH</small>

                    </div>
                  </div>

                  <span className="ev-status">
                    {result.status}
                  </span>

                </div>

                <div className="ev-battery-card">

                  <h3>Current Battery Charge</h3>

                  <div className="ev-battery-terminal" />

                  <div className="ev-battery-body">

                    <div
                      className="ev-battery-fill"
                      style={{
                        height: `${result.charge}%`
                      }}
                    />

                    <strong>{result.charge}%</strong>

                  </div>

                  <p className="ev-muted">
                    State of Charge (SOC)
                  </p>

                </div>

              </div>

              <div className="ev-result-stats">

                <div>
                  <span><Icon name="road" /></span>
                  <p>Estimated Driving Range</p>
                  <h2>{result.estimatedRange} km</h2>
                </div>

                <div>
                  <span><Icon name="bolt" /></span>
                  <p>Available Energy</p>
                  <h2>{result.availableEnergy} kWh</h2>
                </div>

                <div>
                  <span><Icon name="downtrend" /></span>
                  <p>Capacity Degradation</p>
                  <h2>{result.degradation}%</h2>
                </div>

              </div>

              <div className="ev-breakdown">

                <h3>Battery Information</h3>

                {[
                  ['Original Capacity', `${result.capacity} kWh`],
                  ['Current Full Capacity', `${result.currentCapacity} kWh`],
                  ['State of Health', `${result.health}%`],
                  ['State of Charge', `${result.charge}%`],
                  ['Energy Efficiency', `${result.efficiency} km/kWh`],
                  ['Charge Cycles', result.cycles]
                ].map(([label, value]) => (

                  <div className="ev-detail" key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>

                ))}

              </div>

              <div className="ev-insights">

                <h3><Icon name="idea" /> Battery Insights</h3>

                <p>
                  State of Health represents the remaining
                  capacity compared with the original capacity.
                </p>

                <p>
                  State of Charge represents the current
                  battery charge percentage.
                </p>

                <p>
                  Actual driving range varies with weather,
                  traffic, vehicle load and driving conditions.
                </p>

                <p>
                  Capacity retention alone cannot determine
                  battery safety. Refer to an authorized
                  EV service centre for battery inspection.
                </p>

              </div>

            </section>

          )}

        </div>
        <div className="module-records">
          <img className="module-photo" src={workshopPhoto} alt="" />
          <section className="ev-panel">

          <h2>Battery Analysis History</h2>

          <p className="ev-muted">
            View previously recorded battery information
          </p>

          {history.length === 0 ? (

            <div className="ev-empty">

              <span><Icon name="battery" /></span>

              <h3>No Battery Records</h3>

              <p>Generate your first battery analysis.</p>

            </div>

          ) : (

            <div className="ev-table-wrap">

              <table className="ev-table">

                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Vehicle</th>
                    <th>SOH</th>
                    <th>SOC</th>
                    <th>Range</th>
                    <th>Charge Cycles</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {history.map((item) => (

                    <tr key={item.id}>

                      <td>{item.reference}</td>

                      <td>
                        <strong>{item.vehicleName}</strong>
                        <small>{item.vehicleNumber}</small>
                      </td>

                      <td>{item.health}%</td>

                      <td>{item.charge}%</td>

                      <td>{item.estimatedRange} km</td>

                      <td>{item.cycles}</td>

                      <td>{item.date}</td>

                      <td>

                        <div className="ev-actions">

                         <button
    className="ev-edit"
    onClick={() => editHistory(item)}
  >
    Edit
  </button>

                          <button
                            className="ev-delete"
                            onClick={() =>
                              deleteHistory(item.id)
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

        </section>
        </div>
      </div>

    </div>
  )
}

export default EVBattery
