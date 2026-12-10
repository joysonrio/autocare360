import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'

import { useState, useEffect } from 'react'
import './UsedCarPrediction.css'

const initialForm = {
  vehicle: '',
  year: '',
  fuel: '',
  mileage: '',
  originalPrice: '',
  condition: 'Good',
  owners: '1'
}

const money = (value) =>
  '₹' + Number(value).toLocaleString('en-IN')

function UsedCarPrediction({ vehicles = [], accountName }) {
  const storageKey = moduleStorageKey('autocare_resale', accountName)
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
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
      setError('Unable to save prediction history.')
    }
  }, [history, storageKey])

  const selectVehicle = (e) => {
    const vehicle = vehicles.find(
      (item) => item.number === e.target.value
    )

    if (!vehicle) {
      setForm(initialForm)
      setResult(null)
      return
    }

    setForm({
      ...initialForm,
      vehicle: vehicle.number,
      year: vehicle.year,
      fuel: vehicle.fuel,
      mileage: vehicle.mileage ?? ''
    })

    setResult(null)
    setError('')
  }

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }))

    setResult(null)
    setError('')
  }

  const predictPrice = (e) => {
    e.preventDefault()

    const vehicle = vehicles.find(
      (item) => item.number === form.vehicle
    )

    const currentYear = new Date().getFullYear()
    const year = Number(form.year)
    const mileage = Number(form.mileage)
    const originalPrice = Number(form.originalPrice)
    const owners = Number(form.owners)

    if (
      !vehicle ||
      !Number.isInteger(year) ||
      year < 1900 ||
      year > currentYear ||
      form.mileage === '' ||
      !Number.isFinite(mileage) ||
      mileage < 0 ||
      !Number.isFinite(originalPrice) ||
      originalPrice <= 0 ||
      !Number.isInteger(owners) ||
      owners < 1
    ) {
      setError('Please enter valid vehicle details.')
      return
    }

    const age = currentYear - year

    const ageFactor = Math.pow(0.88, age)

    const mileageFactor = Math.max(
      0.45,
      1 - mileage / 400000
    )

    const conditionFactors = {
      Excellent: 1,
      Good: 0.9,
      Average: 0.75,
      Poor: 0.55
    }

    const conditionFactor =
      conditionFactors[form.condition] || 0.9

    const ownerFactor = Math.max(
      0.65,
      1 - (owners - 1) * 0.05
    )

    const estimatedPrice = Math.round(
      originalPrice *
      ageFactor *
      mileageFactor *
      conditionFactor *
      ownerFactor
    )

    const depreciation =
      originalPrice - estimatedPrice

    const retainedValue = Math.round(
      estimatedPrice / originalPrice * 100
    )

    const prediction = {
      id: crypto.randomUUID(),
      reference:
        'AP-' + crypto.randomUUID().slice(0, 8),
      vehicleName: vehicle.name,
      vehicleNumber: vehicle.number,
      year,
      age,
      mileage,
      fuel: form.fuel,
      condition: form.condition,
      owners,
      originalPrice,
      estimatedPrice,
      depreciation,
      retainedValue,
      minimum: Math.round(estimatedPrice * 0.85),
      maximum: Math.min(
        originalPrice,
        Math.round(estimatedPrice * 1.15)
      ),
      date: new Date().toLocaleString('en-IN')
    }

    setResult(prediction)
    setHistory((previous) => [
      prediction,
      ...previous
    ])

    setError('')
  }

  const resetForm = () => {
    setForm(initialForm)
    setResult(null)
    setError('')
  }

  const deleteHistory = (id) => {
    if (window.confirm('Delete this prediction?')) {
      setHistory((previous) =>
        previous.filter((item) => item.id !== id)
      )

      if (result?.id === id) {
        setResult(null)
      }
    }
  }

  const averagePrice = history.length
    ? Math.round(
        history.reduce(
          (sum, item) => sum + item.estimatedPrice,
          0
        ) / history.length
      )
    : 0

  const highestPrice = Math.max(
    0,
    ...history.map((item) => item.estimatedPrice)
  )

  const stats = [
    {
      title: 'Total Predictions',
      value: history.length,
      icon: 'chart',
      color: 'blue'
    },
    {
      title: 'Average Resale Value',
      value: money(averagePrice),
      icon: 'wallet',
      color: 'green'
    },
    {
      title: 'Highest Predicted Value',
      value: money(highestPrice),
      icon: 'trend',
      color: 'purple'
    },
    {
      title: 'Registered Vehicles',
      value: vehicles.length,
      icon: 'car',
      color: 'orange'
    }
  ]

  return (
    <div className="up-page">

      <header className="up-header">
        <div>
          <h1 className="icon-heading"><Icon name="trend" /> AI Used Car Price Prediction</h1>
          <p>Estimate your vehicle resale value</p>
        </div>

        <button
          className="up-primary"
          onClick={resetForm}
        >
          <Icon name="plus" /> New Prediction
        </button>
      </header>

      <div className="up-notice">
        Prototype Mode: This calculator uses sample
        depreciation rules, not live market prices
        or a trained machine learning model.
      </div>

      <section className="up-stats">
        {stats.map((item) => (
          <div
            className="up-stat-card"
            key={item.title}
          >
            <div className={`up-icon ${item.color}`}>
              <Icon name={item.icon} />
            </div>

            <p>{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}
      </section>

      <section className="up-panel">

        <h2>Vehicle Price Prediction</h2>

        <p className="up-muted">
          Enter vehicle details to estimate resale value
        </p>

        <form onSubmit={predictPrice}>

          <div className="up-form-grid">

            <div className="up-full">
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
                required
              />
            </div>

            <div>
              <label>Fuel Type</label>

              <input
                value={form.fuel}
                readOnly
                placeholder="Fuel type"
              />
            </div>

            <div>
              <label>Total Mileage (km)</label>

              <input
                type="number"
                name="mileage"
                value={form.mileage}
                onChange={handleChange}
                min="0"
                required
              />
            </div>

            <div>
              <label>Original Purchase Price (₹)</label>

              <input
                type="number"
                name="originalPrice"
                value={form.originalPrice}
                onChange={handleChange}
                placeholder="Example: 800000"
                min="1"
                required
              />
            </div>

            <div>
              <label>Vehicle Condition</label>

              <select
                name="condition"
                value={form.condition}
                onChange={handleChange}
              >
                <option>Excellent</option>
                <option>Good</option>
                <option>Average</option>
                <option>Poor</option>
              </select>
            </div>

            <div>
              <label>Number of Owners</label>

              <select
                name="owners"
                value={form.owners}
                onChange={handleChange}
              >
                <option value="1">First Owner</option>
                <option value="2">Second Owner</option>
                <option value="3">Third Owner</option>
                <option value="4">Fourth Owner</option>
                <option value="5">Fifth Owner</option>
              </select>
            </div>

          </div>

          {error && (
            <div className="up-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="up-primary up-predict"
            disabled={vehicles.length === 0}
          >
            <Icon name="chart" /> Predict Car Price
          </button>

          {vehicles.length === 0 && (
            <p className="up-muted">
              Register a vehicle in My Vehicles first.
            </p>
          )}

        </form>
      </section>

      {result && (

        <section className="up-panel">

          <h2>Price Prediction Result</h2>

          <p className="up-muted">
            {result.vehicleName} - {result.reference}
          </p>

          <div className="up-result-banner">
            <p>Estimated Resale Value</p>

            <h1>{money(result.estimatedPrice)}</h1>

            <span>
              Illustrative Range:
              {' '}{money(result.minimum)}
              {' - '}{money(result.maximum)}
            </span>
          </div>

          <div className="up-result-grid">

            <div className="up-breakdown">

              <h3>Price Breakdown</h3>

              <div className="up-detail">
                <span>Original Price</span>
                <strong>
                  {money(result.originalPrice)}
                </strong>
              </div>

              <div className="up-detail">
                <span>Estimated Depreciation</span>
                <strong className="up-red">
                  {money(result.depreciation)}
                </strong>
              </div>

              <div className="up-detail">
                <span>Estimated Resale Price</span>
                <strong className="up-green">
                  {money(result.estimatedPrice)}
                </strong>
              </div>

              <div className="up-detail">
                <span>Vehicle Age</span>
                <strong>{result.age} years</strong>
              </div>

              <div className="up-detail">
                <span>Vehicle Condition</span>
                <strong>{result.condition}</strong>
              </div>

            </div>

            <div className="up-chart-card">

              <h3>Vehicle Value Retention</h3>

              <div
                className="up-donut"
                style={{
                  background: `conic-gradient(
                    #2563eb 0% ${result.retainedValue}%,
                    #e2e8f0 ${result.retainedValue}% 100%
                  )`
                }}
              >
                <div className="up-donut-centre">
                  <strong>
                    {result.retainedValue}%
                  </strong>
                  <small>Retained Value</small>
                </div>
              </div>

              <div className="up-legend">
                <span><Icon name="dot" /> Retained Value</span>
                <span><Icon name="circle" /> Depreciation</span>
              </div>

            </div>

          </div>

          <div className="up-insights">

            <h3><Icon name="idea" /> Valuation Insights</h3>

            <p>
              Vehicle mileage:
              {' '}
              <strong>
                {result.mileage.toLocaleString('en-IN')} km
              </strong>
            </p>

            <p>
              Number of owners:
              {' '}<strong>{result.owners}</strong>
            </p>

            <p>
              Fuel type:
              {' '}<strong>{result.fuel}</strong>
            </p>

            <p>
              Actual resale value depends on market demand,
              vehicle variant, service records, inspection
              and accident history.
            </p>

          </div>

          <div className="up-notice">
            The displayed price range is an illustrative
            allowance of up to ±15%, not a validated
            statistical prediction interval.
          </div>

        </section>

      )}

      <section className="up-panel">

        <h2>Prediction History</h2>

        <p className="up-muted">
          View previous vehicle price estimates
        </p>

        {history.length === 0 ? (

          <div className="up-empty">
            <span><Icon name="chart" /></span>
            <h3>No Predictions Found</h3>
            <p>Generate your first car price estimate.</p>
          </div>

        ) : (

          <div className="up-table-wrap">

            <table className="up-table">

              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Vehicle</th>
                  <th>Year</th>
                  <th>Condition</th>
                  <th>Original Price</th>
                  <th>Estimated Price</th>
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

                    <td>{item.year}</td>

                    <td>{item.condition}</td>

                    <td>{money(item.originalPrice)}</td>

                    <td className="up-green">
                      {money(item.estimatedPrice)}
                    </td>

                    <td>{item.date}</td>

                    <td>
                      <div className="up-actions">

                        <button
                          className="up-view"
                          onClick={() => setResult(item)}
                        >
                          View
                        </button>

                        <button
                          className="up-delete"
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
  )
}

export default UsedCarPrediction
