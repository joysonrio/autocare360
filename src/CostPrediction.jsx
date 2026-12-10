import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'

import { useState, useEffect } from 'react'
import './CostPrediction.css'
import workshopPhoto from './assets/workshop.png'

const serviceRates = {
  'General Service': {
    parts: 1800,
    labour: 700
  },
  'Engine Oil Replacement': {
    parts: 1500,
    labour: 400
  },
  'Brake Service': {
    parts: 2500,
    labour: 1000
  },
  'Battery Replacement': {
    parts: 4500,
    labour: 500
  },
  'AC Service': {
    parts: 2000,
    labour: 1200
  },
  'Full Vehicle Service': {
    parts: 4500,
    labour: 2000
  },
  'Tyre Replacement': {
    parts: 6000,
    labour: 600
  },
  'Clutch Service': {
    parts: 5000,
    labour: 2000
  }
}

const initialForm = {
  vehicle: '',
  year: '',
  fuel: '',
  mileage: '',
  service: ''
}

const money = (value) =>
  '₹' + Number(value).toLocaleString('en-IN')

function CostPrediction({ vehicles = [], accountName }) {
  const storageKey = moduleStorageKey('autocare_costs', accountName)

  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)

  const [history, setHistory] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(storageKey) || '[]'
      )

      return Array.isArray(saved) ? saved : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(
      storageKey,
      JSON.stringify(history)
    )
  }, [history, storageKey])

  const selectVehicle = (e) => {

    const selected = vehicles.find(
      (vehicle) => vehicle.number === e.target.value
    )

    if (!selected) {
      setForm(initialForm)
      setResult(null)
      return
    }

    setForm({
      vehicle: selected.number,
      year: selected.year || '',
      fuel: selected.fuel || '',
      mileage: selected.mileage ?? '',
      service: ''
    })

    setResult(null)
  }

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }))

    setResult(null)
  }

  const predictCost = (e) => {

    e.preventDefault()

    const selectedVehicle = vehicles.find(
      (vehicle) => vehicle.number === form.vehicle
    )

    const currentYear = new Date().getFullYear()
    const year = Number(form.year)
    const mileage = Number(form.mileage)

    if (
      !selectedVehicle ||
      !serviceRates[form.service] ||
      form.mileage === '' ||
      !Number.isFinite(mileage) ||
      mileage < 0 ||
      !Number.isInteger(year) ||
      year < 1900 ||
      year > currentYear
    ) {
      alert('Please enter valid vehicle and service details.')
      return
    }

    const age = currentYear - year
    const base = serviceRates[form.service]

    const ageFactor = 1 + Math.min(age, 20) * 0.025

    const mileageFactor =
      1 + Math.min(mileage / 100000, 2) * 0.1

    const fuelFactors = {
      Petrol: 1,
      Diesel: 1.15,
      CNG: 1.05,
      Electric: 1,
      Hybrid: 1.2
    }

    const fuelFactor = fuelFactors[form.fuel] || 1

    const parts = Math.round(
      base.parts *
      ageFactor *
      mileageFactor *
      fuelFactor
    )

    const labour = Math.round(
      base.labour * ageFactor
    )

    const additional = Math.round(
      (parts + labour) * 0.1
    )

    const total = parts + labour + additional

    const prediction = {
      id: crypto.randomUUID(),
      reference: 'CP-' + crypto.randomUUID().slice(0, 8),
      vehicleName: selectedVehicle.name,
      vehicleNumber: selectedVehicle.number,
      year,
      age,
      mileage,
      fuel: form.fuel,
      service: form.service,
      parts,
      labour,
      additional,
      total,
      minimum: Math.round(total * 0.8),
      maximum: Math.round(total * 1.2),
      date: new Date().toLocaleString('en-IN')
    }

    setResult(prediction)

    setHistory((previous) => [
      prediction,
      ...previous
    ])
  }

  const resetForm = () => {
    setForm(initialForm)
    setResult(null)
  }

  const deletePrediction = (id) => {

    if (window.confirm('Delete this prediction?')) {

      setHistory((previous) =>
        previous.filter((item) => item.id !== id)
      )

      if (result?.id === id) {
        setResult(null)
      }
    }
  }

  const averageCost = history.length > 0
    ? Math.round(
        history.reduce(
          (total, item) => total + item.total, 0
        ) / history.length
      )
    : 0

  const highestCost = Math.max(
    0,
    ...history.map((item) => item.total)
  )

  const stats = [
    {
      title: 'Total Predictions',
      value: history.length,
      icon: 'chart',
      color: 'blue'
    },
    {
      title: 'Average Estimated Cost',
      value: money(averageCost),
      icon: 'wallet',
      color: 'green'
    },
    {
      title: 'Highest Estimated Cost',
      value: money(highestCost),
      icon: 'trend',
      color: 'orange'
    },
    {
      title: 'Service Categories',
      value: Object.keys(serviceRates).length,
      icon: 'tool',
      color: 'purple'
    }
  ]

  return (
    <div className="cp-page">

      <header className="cp-header">

        <div>
          <h1 className="icon-heading"><Icon name="wallet" /> AI Maintenance Cost Prediction</h1>
          <p>
            Estimate and plan your vehicle maintenance expenses
          </p>
        </div>

        <button
          className="cp-secondary"
          onClick={resetForm}
        >
          <Icon name="plus" /> New Prediction
        </button>

      </header>

      <div className="cp-notice">
        Prototype Mode: Estimates use sample service rates
        and mathematical formulas, not live workshop prices
        or a trained machine learning model.
      </div>

      <section className="cp-stats">

        {stats.map((item) => (

          <div
            className="cp-stat-card"
            key={item.title}
          >

            <div className={`cp-icon ${item.color}`}>
              <Icon name={item.icon} />
            </div>

            <p>{item.title}</p>
            <h2>{item.value}</h2>

          </div>

        ))}

      </section>

      <div className="module-layout">
        <div className="module-workspace">
          <section className="cp-panel">

            <h2>Maintenance Cost Calculator</h2>

            <p className="cp-muted">
              Select your vehicle and service requirements
            </p>

            <form onSubmit={predictCost}>

              <div className="cp-form-grid">

                <div className="cp-full">

                  <label>Select Vehicle</label>

                  <select
                    value={form.vehicle}
                    onChange={selectVehicle}
                    required
                  >

                    <option value="">
                      -- Select Vehicle --
                    </option>

                    {vehicles.map((vehicle) => (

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

                  <label>Manufacturing Year</label>

                  <input
                    type="number"
                    name="year"
                    value={form.year}
                    onChange={handleChange}
                    min="1900"
                    max={new Date().getFullYear()}
                    placeholder="Vehicle year"
                    required
                  />

                </div>

                <div>

                  <label>Fuel Type</label>

                  <input
                    type="text"
                    value={form.fuel}
                    placeholder="Fuel type"
                    readOnly
                  />

                </div>

                <div>

                  <label>Current Mileage (km)</label>

                  <input
                    type="number"
                    name="mileage"
                    value={form.mileage}
                    onChange={handleChange}
                    placeholder="Enter mileage"
                    min="0"
                    required
                  />

                </div>

                <div>

                  <label>Service Type</label>

                  <select
                    name="service"
                    value={form.service}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      -- Select Service --
                    </option>

                    {Object.keys(serviceRates).map(
                      (service) => (
                        <option key={service}>
                          {service}
                        </option>
                      )
                    )}

                  </select>

                </div>

              </div>

              {vehicles.length === 0 && (
                <p className="cp-muted">
                  Please register a vehicle in My Vehicles first.
                </p>
              )}

              <button
                type="submit"
                className="cp-primary cp-predict"
                disabled={vehicles.length === 0}
              >
                <Icon name="chart" /> Predict Maintenance Cost
              </button>

            </form>

          </section>

          {result && (

            <section className="cp-panel">

              <div className="cp-result-header">

                <div>
                  <h2>Cost Prediction Result</h2>
                  <p>{result.vehicleName} - {result.service}</p>
                </div>

                <span className="cp-reference">
                  {result.reference}
                </span>

              </div>

              <div className="cp-total">

                <p>Total Estimated Maintenance Cost</p>

                <h1>{money(result.total)}</h1>

                <span>
                  Illustrative Range:
                  {' '}{money(result.minimum)}
                  {' - '}{money(result.maximum)}
                </span>

              </div>

              <div className="cp-result-grid">

                <div className="cp-breakdown">

                  <h3>Cost Breakdown</h3>

                  <div className="cp-detail">
                    <span>Spare Parts Cost</span>
                    <strong>{money(result.parts)}</strong>
                  </div>

                  <div className="cp-detail">
                    <span>Labour Cost</span>
                    <strong>{money(result.labour)}</strong>
                  </div>

                  <div className="cp-detail">
                    <span>Additional Allowance (10%)</span>
                    <strong>{money(result.additional)}</strong>
                  </div>

                  <div className="cp-detail cp-final">
                    <span>Total Cost</span>
                    <strong>{money(result.total)}</strong>
                  </div>

                </div>

                <div className="cp-chart-card">

                  <h3>Cost Distribution</h3>

                  <div
                    className="cp-donut"
                    style={{
                      background: `conic-gradient(
                        #2563eb 0% ${
                          result.parts / result.total * 100
                        }%,
                        #16a34a ${
                          result.parts / result.total * 100
                        }% ${
                          (result.parts + result.labour) /
                          result.total * 100
                        }%,
                        #f59e0b ${
                          (result.parts + result.labour) /
                          result.total * 100
                        }% 100%
                      )`
                    }}
                  >

                    <div className="cp-donut-centre">
                      <small>Total Cost</small>
                      <strong>{money(result.total)}</strong>
                    </div>

                  </div>

                  <div className="cp-legend">

                    <div>
                      <i className="cp-dot-blue" />
                      Spare Parts
                    </div>

                    <div>
                      <i className="cp-dot-green" />
                      Labour
                    </div>

                    <div>
                      <i className="cp-dot-orange" />
                      Additional
                    </div>

                  </div>

                </div>

              </div>

              <div className="cp-insights">

                <h3><Icon name="idea" /> Maintenance Cost Insights</h3>

                <p>
                  Vehicle Age: <strong>{result.age} years</strong>
                </p>

                <p>
                  Current Mileage:
                  {' '}
                  <strong>
                    {result.mileage.toLocaleString('en-IN')} km
                  </strong>
                </p>

                <p>
                  Service Type: <strong>{result.service}</strong>
                </p>

                <p>
                  Request an itemized quotation from a qualified
                  workshop before approving maintenance work.
                </p>

              </div>

              <div className="cp-notice">
                The displayed range is a demonstration allowance
                of ±20%, not a statistically validated prediction
                interval. Actual costs depend on the vehicle,
                location, parts and workshop.
              </div>

            </section>

          )}

        </div>
        <div className="module-records">
          <img className="module-photo" src={workshopPhoto} alt="" />
          <section className="cp-panel">

          <h2>Prediction History</h2>

          <p className="cp-muted">
            View your previous maintenance cost estimates
          </p>

          {history.length === 0 ? (

            <div className="cp-empty">

              <span><Icon name="chart" /></span>
              <h3>No Predictions Found</h3>
              <p>Generate your first maintenance cost estimate.</p>

            </div>

          ) : (

            <div className="cp-table-wrap">

              <table className="cp-table">

                <thead>

                  <tr>
                    <th>Prediction ID</th>
                    <th>Vehicle</th>
                    <th>Service</th>
                    <th>Mileage</th>
                    <th>Estimated Cost</th>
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

                      <td>{item.service}</td>

                      <td>{item.mileage} km</td>

                      <td className="cp-price">
                        {money(item.total)}
                      </td>

                      <td>{item.date}</td>

                      <td>

                        <div className="cp-actions">

                          <button
                            className="cp-view"
                            onClick={() => setResult(item)}
                          >
                            View
                          </button>

                          <button
                            className="cp-delete"
                            onClick={() =>
                              deletePrediction(item.id)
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

export default CostPrediction
