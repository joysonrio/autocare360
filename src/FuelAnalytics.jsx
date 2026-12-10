import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'
import { useState, useEffect } from 'react'
import './FuelAnalytics.css'

function FuelAnalytics({ vehicles = [], accountName }) {
  const storageKey = moduleStorageKey('autocare_fuel_records', accountName)
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState('all')

  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(storageKey)
      ) || []
    } catch {
      return []
    }
  })

  const [form, setForm] = useState({
    vehicle: '',
    date: '',
    litres: '',
    price: '',
    distance: ''
  })

  useEffect(() => {
    localStorage.setItem(
      storageKey,
      JSON.stringify(records)
    )
  }, [records, storageKey])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const addRecord = (e) => {
    e.preventDefault()

    const litres = Number(form.litres)
    const price = Number(form.price)
    const distance = Number(form.distance)

    if (litres <= 0 || price <= 0 || distance < 0) {
      alert('Please enter valid fuel details')
      return
    }

    const vehicle = vehicles.find(
      (v) => v.number === form.vehicle
    )

    if (!vehicle || vehicle.fuel === 'Electric') {
      alert('Please select a fuel-based vehicle')
      return
    }

    const newRecord = {
      id: crypto.randomUUID(),
      vehicle: vehicle.name,
      number: vehicle.number,
      date: form.date,
      litres,
      price,
      distance,
      cost: litres * price,
      mileage: distance / litres
    }

    setRecords([newRecord, ...records])

    setForm({
      vehicle: '',
      date: '',
      litres: '',
      price: '',
      distance: ''
    })

    setShowForm(false)
  }

  const deleteRecord = (id) => {
    if (window.confirm('Delete this fuel record?')) {
      setRecords(
        records.filter((record) => record.id !== id)
      )
    }
  }

  const filteredRecords = records.filter(
    (record) =>
      selected === 'all' || record.number === selected
  )

  const totalFuel = filteredRecords.reduce(
    (total, record) => total + record.litres, 0
  )

  const totalCost = filteredRecords.reduce(
    (total, record) => total + record.cost, 0
  )

  const totalDistance = filteredRecords.reduce(
    (total, record) => total + record.distance, 0
  )

  const averageMileage =
    totalFuel > 0 ? totalDistance / totalFuel : 0

  const monthlyData = {}

  filteredRecords.forEach((record) => {
    const month = record.date.slice(0, 7)

    monthlyData[month] =
      (monthlyData[month] || 0) + record.cost
  })

  const months = Object.keys(monthlyData).sort()

  const maxCost = Math.max(
    1, ...Object.values(monthlyData)
  )

  const fuelVehicles = vehicles.filter(
    (v) => v.fuel !== 'Electric'
  )

  return (
    <div className="fa-page">

      <header className="fa-header">
        <div>
          <h1 className="icon-heading"><Icon name="fuel" /> Fuel Analytics</h1>
          <p>Monitor fuel usage, mileage and expenses</p>
        </div>

        <button
          className="fa-primary"
          onClick={() => setShowForm(true)}
        >
          <Icon name="plus" /> Add Fuel Record
        </button>
      </header>

      <section className="fa-filter">
        <label>Select Vehicle</label>

        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          <option value="all">All Vehicles</option>

          {fuelVehicles.map((v) => (
            <option key={v.number} value={v.number}>
              {v.name} - {v.number}
            </option>
          ))}
        </select>
      </section>

      <section className="fa-stats">

        <div className="fa-card">
          <div className="fa-icon blue"><Icon name="fuel" /></div>
          <p>Total Fuel</p>
          <h2>{totalFuel.toFixed(2)} L</h2>
        </div>

        <div className="fa-card">
          <div className="fa-icon green"><Icon name="wallet" /></div>
          <p>Total Expenses</p>
          <h2>
            ₹{totalCost.toLocaleString('en-IN', {
              maximumFractionDigits: 2
            })}
          </h2>
        </div>

        <div className="fa-card">
          <div className="fa-icon orange"><Icon name="chart" /></div>
          <p>Estimated Fuel Efficiency</p>
          <h2>{averageMileage.toFixed(2)} km/L</h2>
        </div>

        <div className="fa-card">
          <div className="fa-icon purple"><Icon name="car" /></div>
          <p>Distance Travelled</p>
          <h2>
            {totalDistance.toLocaleString('en-IN')} km
          </h2>
        </div>

      </section>

      <section className="fa-panel">

        <h2>Monthly Fuel Expenses</h2>

        {months.length === 0 ? (
          <p>No fuel records available.</p>
        ) : (
          <div className="fa-chart">

            {months.map((month) => (
              <div className="fa-chart-row" key={month}>

                <span>{month}</span>

                <div className="fa-track">
                  <div
                    className="fa-bar"
                    style={{
                      width:
                        `${monthlyData[month] / maxCost * 100}%`
                    }}
                  />
                </div>

                <strong>
                  ₹{monthlyData[month].toFixed(2)}
                </strong>

              </div>
            ))}

          </div>
        )}

      </section>

      <section className="fa-panel">

        <h2>Fuel History</h2>
        <p>View and manage your fuel records</p>

        <div className="fa-table-wrapper">
          <table className="fa-table">

            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Date</th>
                <th>Fuel</th>
                <th>Price/L</th>
                <th>Total Cost</th>
                <th>Distance</th>
                <th>Mileage</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredRecords.map((record) => (
                <tr key={record.id}>

                  <td>{record.vehicle}</td>
                  <td>{record.date}</td>
                  <td>{record.litres} L</td>
                  <td>₹{record.price}</td>
                  <td>₹{record.cost.toFixed(2)}</td>
                  <td>{record.distance} km</td>

                  <td>
                    {record.mileage.toFixed(2)} km/L
                  </td>

                  <td>
                    <button
                      className="fa-delete"
                      onClick={() => deleteRecord(record.id)}
                    >
                      Delete
                    </button>
                  </td>

                </tr>
              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="8">
                    No fuel records found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>
        </div>

      </section>

      <section className="fa-panel">
        <h2><Icon name="idea" /> Fuel Insights</h2>

        <p>
          {totalFuel > 0
            ? `Your recorded fuel efficiency is ${averageMileage.toFixed(2)} km/L.`
            : 'Add fuel records to view your fuel efficiency.'}
        </p>

        <p>
          Maintain consistent fuel records to compare
          your monthly running expenses.
        </p>

        <small>
          Mileage estimates depend on accurate fuel
          and distance entries. Use full-tank intervals
          for more reliable measurements.
        </small>
      </section>

      {showForm && (
        <div className="fa-overlay">

          <div className="fa-modal">

            <div className="fa-modal-header">
              <h2><Icon name="fuel" /> Add Fuel Record</h2>

              <button
                className="fa-close" aria-label="Close dialog"
                onClick={() => setShowForm(false)}
              >
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={addRecord}>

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

                {fuelVehicles.map((v) => (
                  <option
                    key={v.number}
                    value={v.number}
                  >
                    {v.name} - {v.number}
                  </option>
                ))}
              </select>

              <label>Fuel Date</label>

              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />

              <label>Fuel Quantity (Litres)</label>

              <input
                type="number"
                name="litres"
                min="0.01"
                step="0.01"
                placeholder="Example: 20"
                value={form.litres}
                onChange={handleChange}
                required
              />

              <label>Fuel Price Per Litre (₹)</label>

              <input
                type="number"
                name="price"
                min="0.01"
                step="0.01"
                placeholder="Example: 102"
                value={form.price}
                onChange={handleChange}
                required
              />

              <label>Distance Travelled (KM)</label>

              <input
                type="number"
                name="distance"
                min="0"
                step="0.01"
                placeholder="Example: 360"
                value={form.distance}
                onChange={handleChange}
                required
              />

              <div className="fa-cost-preview">
                Total Cost: ₹
                {(
                  Number(form.litres) * Number(form.price)
                ).toFixed(2)}
              </div>

              <div className="fa-actions">

                <button
                  type="button"
                  className="fa-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="fa-primary"
                >
                  Save Fuel Record
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  )
}

export default FuelAnalytics