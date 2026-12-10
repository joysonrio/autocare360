import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'

import { useState, useEffect } from 'react'
import './DrivingAnalysis.css'

const emptyForm = {
  vehicle: '',
  date: '',
  distance: '',
  duration: '',
  braking: '0'
}

function DrivingAnalysis({ vehicles = [], accountName }) {
  const storageKey = moduleStorageKey('autocare_trips', accountName)

  const [showForm, setShowForm] = useState(false)
  const [selectedVehicle, setSelectedVehicle] = useState('all')
  const [form, setForm] = useState(emptyForm)

  const [trips, setTrips] = useState(() => {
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
      JSON.stringify(trips)
    )
  }, [trips, storageKey])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const addTrip = (e) => {
    e.preventDefault()

    const vehicle = vehicles.find(
      (v) => v.number === form.vehicle
    )

    const distance = Number(form.distance)
    const duration = Number(form.duration)
    const braking = Number(form.braking)

    if (
      !vehicle ||
      !form.date ||
      !Number.isFinite(distance) ||
      !Number.isFinite(duration) ||
      !Number.isInteger(braking) ||
      distance <= 0 ||
      duration <= 0 ||
      braking < 0
    ) {
      alert('Please enter valid trip details')
      return
    }

    const newTrip = {
      id: crypto.randomUUID(),
      vehicle: vehicle.number,
      vehicleName: vehicle.name,
      date: form.date,
      distance,
      duration,
      braking,
      speed: distance / (duration / 60)
    }

    setTrips((previous) => [...previous, newTrip])
    setForm(emptyForm)
    setShowForm(false)
  }

  const deleteTrip = (id) => {
    if (window.confirm('Delete this trip record?')) {
      setTrips((previous) =>
        previous.filter((trip) => trip.id !== id)
      )
    }
  }

  const filteredTrips =
    selectedVehicle === 'all'
      ? trips
      : trips.filter(
          (trip) => trip.vehicle === selectedVehicle
        )

  const totalDistance = filteredTrips.reduce(
    (total, trip) => total + trip.distance, 0
  )

  const totalDuration = filteredTrips.reduce(
    (total, trip) => total + trip.duration, 0
  )

  const totalBraking = filteredTrips.reduce(
    (total, trip) => total + trip.braking, 0
  )

  const averageSpeed =
    totalDuration > 0
      ? totalDistance / (totalDuration / 60)
      : 0

  const dailyData = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - index))

      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
      ].join('-')

      return {
        day: date.toLocaleDateString('en-IN', {
          weekday: 'short'
        }),
        distance: filteredTrips
          .filter((trip) => trip.date === key)
          .reduce(
            (total, trip) => total + trip.distance, 0
          )
      }
    }
  )

  const maxDistance = Math.max(
    1,
    ...dailyData.map((day) => day.distance)
  )

  return (
    <div className="da-page">

      <header className="da-header">
        <div>
          <h1 className="icon-heading"><Icon name="wheel" /> Driving Analysis</h1>
          <p>Monitor your driving behaviour and trip records</p>
        </div>

        <button
          className="da-primary"
          onClick={() => {
            if (vehicles.length === 0) {
              alert('Please add a vehicle first')
              return
            }
            setShowForm(true)
          }}
        >
          <Icon name="plus" /> Add Trip
        </button>
      </header>

      <section className="da-panel">
        <label>Select Vehicle</label>

        <select
          value={selectedVehicle}
          onChange={(e) =>
            setSelectedVehicle(e.target.value)
          }
        >
          <option value="all">All Vehicles</option>

          {vehicles.map((vehicle) => (
            <option
              key={vehicle.number}
              value={vehicle.number}
            >
              {vehicle.name} - {vehicle.number}
            </option>
          ))}
        </select>
      </section>

      <section className="da-stats">

        <div className="da-stat-card">
          <div className="da-icon da-blue"><Icon name="car" /></div>
          <p>Total Trips</p>
          <h2>{filteredTrips.length}</h2>
        </div>

        <div className="da-stat-card">
          <div className="da-icon da-green"><Icon name="road" /></div>
          <p>Total Distance</p>
          <h2>{totalDistance.toFixed(1)} km</h2>
        </div>

        <div className="da-stat-card">
          <div className="da-icon da-orange"><Icon name="chart" /></div>
          <p>Average Speed</p>
          <h2>{averageSpeed.toFixed(1)} km/h</h2>
        </div>

        <div className="da-stat-card">
          <div className="da-icon da-purple"><Icon name="clock" /></div>
          <p>Driving Duration</p>
          <h2>{(totalDuration / 60).toFixed(1)} hrs</h2>
        </div>

      </section>

      <section className="da-analysis-grid">

        <div className="da-panel">
          <h2>Weekly Driving Distance</h2>
          <p className="da-muted">Last seven days</p>

          <div className="da-chart">

            {dailyData.map((day, index) => (
              <div className="da-chart-column" key={index}>

                <strong>{day.distance.toFixed(0)} km</strong>

                <div className="da-bar-track">
                  <div
                    className="da-bar"
                    style={{
                      height:
                        `${day.distance / maxDistance * 100}%`
                    }}
                  />
                </div>

                <span>{day.day}</span>

              </div>
            ))}

          </div>
        </div>

        <div className="da-panel">
          <h2>Driving Behaviour</h2>

          <div className="da-behaviour-icon"><Icon name="trend" /></div>

          <div className="da-detail">
            <span>Recorded Trips</span>
            <strong>{filteredTrips.length}</strong>
          </div>

          <div className="da-detail">
            <span>Harsh Braking Events</span>
            <strong>{totalBraking}</strong>
          </div>

          <div className="da-detail">
            <span>Events per 100 km</span>
            <strong>
              {totalDistance > 0
                ? (totalBraking / totalDistance * 100).toFixed(2)
                : 'N/A'}
            </strong>
          </div>

          <p className="da-note">
            Based on manually entered trip information.
            This is not a certified driving safety assessment.
          </p>

        </div>

      </section>

      <section className="da-panel">

        <h2>Trip History</h2>
        <p className="da-muted">
          View and manage your recorded trips
        </p>

        <div className="da-table-wrapper">

          <table className="da-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Date</th>
                <th>Distance</th>
                <th>Duration</th>
                <th>Avg Speed</th>
                <th>Braking Events</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredTrips.length === 0 ? (
                <tr>
                  <td colSpan="7" className="da-empty">
                    No trip records found. Add your first trip.
                  </td>
                </tr>
              ) : (
                filteredTrips.map((trip) => (
                  <tr key={trip.id}>
                    <td>{trip.vehicleName}</td>
                    <td>{trip.date}</td>
                    <td>{trip.distance} km</td>
                    <td>{trip.duration} min</td>
                    <td>{trip.speed.toFixed(1)} km/h</td>
                    <td>{trip.braking}</td>
                    <td>
                      <button
                        className="da-delete"
                        onClick={() => deleteTrip(trip.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>

        </div>

      </section>

      <section className="da-panel">

        <h2><Icon name="idea" /> Driving Insights</h2>

        <div className="da-insight">
          <strong>Trip Performance</strong>
          <p>
            {filteredTrips.length > 0
              ? `You have recorded ${filteredTrips.length} trips covering ${totalDistance.toFixed(1)} km.`
              : 'Add trip records to generate driving insights.'}
          </p>
        </div>

        <div className="da-insight">
          <strong>Braking Analysis</strong>
          <p>
            {filteredTrips.length === 0
              ? 'No driving events recorded yet.'
              : `You have recorded ${totalBraking} harsh braking events.`}
          </p>
        </div>

        <div className="da-insight">
          <strong>Driving Recommendation</strong>
          <p>
            Follow posted speed limits, maintain a safe
            following distance and avoid distracted driving.
          </p>
        </div>

      </section>

      {showForm && (

        <div className="da-modal-overlay">

          <div className="da-modal">

            <div className="da-modal-header">
              <h2>Add Trip Record</h2>

              <button
                className="da-close" aria-label="Close dialog"
                onClick={() => setShowForm(false)}
              >
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={addTrip}>

              <label>Select Vehicle</label>

              <select
                name="vehicle"
                value={form.vehicle}
                onChange={handleChange}
                required
              >
                <option value="">-- Select Vehicle --</option>

                {vehicles.map((vehicle) => (
                  <option
                    key={vehicle.number}
                    value={vehicle.number}
                  >
                    {vehicle.name} - {vehicle.number}
                  </option>
                ))}

              </select>

              <label>Trip Date</label>

              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />

              <label>Distance Travelled (km)</label>

              <input
                type="number"
                name="distance"
                placeholder="Enter distance"
                min="0.1"
                step="0.1"
                value={form.distance}
                onChange={handleChange}
                required
              />

              <label>Trip Duration (minutes)</label>

              <input
                type="number"
                name="duration"
                placeholder="Enter duration"
                min="1"
                value={form.duration}
                onChange={handleChange}
                required
              />

              <label>Harsh Braking Events</label>

              <input
                type="number"
                name="braking"
                min="0"
                step="1"
                value={form.braking}
                onChange={handleChange}
                required
              />

              <div className="da-modal-actions">

                <button
                  type="button"
                  className="da-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="da-primary"
                >
                  Save Trip
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default DrivingAnalysis
