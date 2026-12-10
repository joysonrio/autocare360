import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'

import { useState, useEffect } from 'react'
import './ServiceBooking.css'
import workshopPhoto from './assets/workshop.png'

const centres = [
  {
    name: 'AutoCare Service Centre',
    type: 'General Service & Maintenance',
    icon: 'tool'
  },
  {
    name: 'Premium Auto Workshop',
    type: 'Engine & Electrical Inspection',
    icon: 'settings'
  },
  {
    name: 'Smart EV Service Centre',
    type: 'Electric Vehicle Maintenance',
    icon: 'battery'
  }
]

const initialForm = {
  vehicle: '',
  centre: '',
  service: '',
  date: '',
  time: '',
  notes: ''
}

function ServiceBooking({ vehicles = [], accountName }) {
  const storageKey = moduleStorageKey('autocare_bookings', accountName)

  const [bookings, setBookings] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(storageKey)
      ) || []
    } catch {
      return []
    }
  })

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(initialForm)

  const now = new Date()
  const today = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10)

  useEffect(() => {
    localStorage.setItem(
      storageKey,
      JSON.stringify(bookings)
    )
  }, [bookings, storageKey])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const openBooking = (centre = '') => {
    setForm({
      ...initialForm,
      centre
    })
    setShowForm(true)
  }

  const addBooking = (e) => {
    e.preventDefault()

    const vehicle = vehicles.find(
      (v) => v.number === form.vehicle
    )

    if (!vehicle) {
      alert('Please select a vehicle')
      return
    }

    const appointment = new Date(
      `${form.date}T${form.time}`
    )

    if (appointment <= new Date()) {
      alert('Please select a future date and time')
      return
    }

    const duplicate = bookings.some(
      (b) =>
        b.vehicle === form.vehicle &&
        b.date === form.date &&
        b.time === form.time &&
        b.status !== 'Cancelled'
    )

    if (duplicate) {
      alert('This vehicle already has a booking at this time')
      return
    }

    const newBooking = {
      ...form,
      id: 'AC-' + crypto.randomUUID().slice(0, 8),
      vehicleName: vehicle.name,
      status: 'Pending'
    }

    setBookings([newBooking, ...bookings])
    setShowForm(false)
    setForm(initialForm)

    alert('Demo service booking created successfully!')
  }

  const updateStatus = (id, status) => {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === id
          ? { ...booking, status }
          : booking
      )
    )
  }

  const cancelBooking = (id) => {
    if (window.confirm('Cancel this booking?')) {
      updateStatus(id, 'Cancelled')
    }
  }

  const deleteBooking = (id) => {
    if (window.confirm('Delete this booking record?')) {
      setBookings((previous) =>
        previous.filter((b) => b.id !== id)
      )
    }
  }

  const pending = bookings.filter(
    (b) => b.status === 'Pending'
  ).length

  const confirmed = bookings.filter(
    (b) => b.status === 'Confirmed'
  ).length

  const completed = bookings.filter(
    (b) => b.status === 'Completed'
  ).length

  const stats = [
    {
      icon: 'calendar',
      title: 'Total Bookings',
      value: bookings.length,
      color: 'blue'
    },
    {
      icon: 'hourglass',
      title: 'Pending',
      value: pending,
      color: 'orange'
    },
    {
      icon: 'check',
      title: 'Confirmed',
      value: confirmed,
      color: 'green'
    },
    {
      icon: 'clipboard',
      title: 'Completed',
      value: completed,
      color: 'purple'
    }
  ]

  return (
    <div className="sb-page">

      <header className="sb-header">
        <div>
          <h1 className="icon-heading"><Icon name="calendar" /> Service Booking</h1>
          <p>Schedule and manage vehicle services</p>
        </div>

        <button
          className="sb-primary"
          onClick={() => openBooking()}
        >
          <Icon name="plus" /> Book Service
        </button>
      </header>

      <div className="sb-demo-note">
        Demo Mode: Service centres and booking
        confirmations are simulated.
      </div>

      <section className="sb-stats">
        {stats.map((item) => (
          <div className="sb-stat-card" key={item.title}>

            <div className={`sb-icon ${item.color}`}>
              <Icon name={item.icon} />
            </div>

            <p>{item.title}</p>
            <h2>{item.value}</h2>

          </div>
        ))}
      </section>

      <div className="garage-layout">
        <section className="sb-panel">

        <h2>Available Service Centres</h2>
        <p className="sb-subtitle">
          Select a demo service centre
        </p>

        <div className="sb-centre-grid">

          {centres.map((centre) => (
            <div
              className="sb-centre-card"
              key={centre.name}
            >

              <div className="sb-centre-icon">
                <Icon name={centre.icon} />
              </div>

              <h3>{centre.name}</h3>
              <p>{centre.type}</p>

              <span className="sb-centre-label">
                Demo Service Centre
              </span>

              <button
                className="sb-primary"
                onClick={() => openBooking(centre.name)}
              >
                Book Now
              </button>

            </div>
          ))}

        </div>

      </section>
        <img className="garage-photo" src={workshopPhoto} alt="" />
      </div>

      <section className="sb-panel">

        <h2>Booking History</h2>

        <p className="sb-subtitle">
          View and manage your service appointments
        </p>

        {bookings.length === 0 ? (

          <div className="sb-empty">
            <span><Icon name="calendar" /></span>
            <h3>No Bookings Found</h3>
            <p>Create your first service booking.</p>

            <button
              className="sb-primary"
              onClick={() => openBooking()}
            >
              <Icon name="plus" /> Book Service
            </button>
          </div>

        ) : (

          <div className="sb-table-wrap">

            <table className="sb-table">

              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Vehicle</th>
                  <th>Service Centre</th>
                  <th>Service Type</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {bookings.map((booking) => (
                  <tr key={booking.id}>

                    <td>{booking.id}</td>

                    <td>
                      <strong>{booking.vehicleName}</strong>
                      <small>{booking.vehicle}</small>
                    </td>

                    <td>{booking.centre}</td>

                    <td>{booking.service}</td>

                    <td>
                      {booking.date}
                      <small>{booking.time}</small>
                    </td>

                    <td>
                      <span
                        className={
                          `sb-status ${booking.status.toLowerCase()}`
                        }
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td>
                      <div className="sb-actions">

                        {booking.status === 'Pending' && (
                          <button
                            className="sb-confirm"
                            onClick={() =>
                              updateStatus(
                                booking.id,
                                'Confirmed'
                              )
                            }
                          >
                            Demo Confirm
                          </button>
                        )}

                        {booking.status === 'Confirmed' && (
                          <button
                            className="sb-confirm"
                            onClick={() =>
                              updateStatus(
                                booking.id,
                                'Completed'
                              )
                            }
                          >
                            Demo Complete
                          </button>
                        )}

                        {['Pending', 'Confirmed'].includes(
                          booking.status
                        ) && (
                          <button
                            className="sb-danger"
                            onClick={() =>
                              cancelBooking(booking.id)
                            }
                          >
                            Cancel
                          </button>
                        )}

                        {['Cancelled', 'Completed'].includes(
                          booking.status
                        ) && (
                          <button
                            className="sb-danger"
                            onClick={() =>
                              deleteBooking(booking.id)
                            }
                          >
                            Delete
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      {showForm && (

        <div className="sb-overlay">

          <div
            className="sb-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sb-modal-title"
          >

            <div className="sb-modal-header">

              <h2 id="sb-modal-title">
                Book Vehicle Service
              </h2>

              <button
                className="sb-close"
                aria-label="Close booking form"
                onClick={() => setShowForm(false)}
              >
                <Icon name="close" />
              </button>

            </div>

            <form onSubmit={addBooking}>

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

                {vehicles.map((vehicle) => (
                  <option
                    key={vehicle.number}
                    value={vehicle.number}
                  >
                    {vehicle.name} - {vehicle.number}
                  </option>
                ))}

              </select>

              {vehicles.length === 0 && (
                <p>Please register a vehicle first.</p>
              )}

              <label>Service Centre</label>

              <select
                name="centre"
                value={form.centre}
                onChange={handleChange}
                required
              >

                <option value="">
                  -- Select Service Centre --
                </option>

                {centres.map((centre) => (
                  <option
                    key={centre.name}
                    value={centre.name}
                  >
                    {centre.name}
                  </option>
                ))}

              </select>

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

                <option>General Service</option>
                <option>Engine Oil Replacement</option>
                <option>Brake Inspection</option>
                <option>Battery Inspection</option>
                <option>Tyre Inspection</option>
                <option>AC Service</option>
                <option>EV Battery Inspection</option>
                <option>Full Vehicle Inspection</option>

              </select>

              <div className="sb-form-grid">

                <div>
                  <label>Booking Date</label>

                  <input
                    type="date"
                    name="date"
                    min={today}
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Booking Time</label>

                  <input
                    type="time"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <label>Additional Notes</label>

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Enter additional service requirements"
                rows="3"
              />

              <div className="sb-modal-actions">

                <button
                  type="button"
                  className="sb-secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="sb-primary"
                  disabled={vehicles.length === 0}
                >
                  Confirm Booking Request
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default ServiceBooking
