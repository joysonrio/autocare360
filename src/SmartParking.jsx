import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'

import { useState, useEffect } from 'react'
import './SmartParking.css'

const PARKING_RATE = 30

const initialSlots = Array.from(
  { length: 12 },
  (_, index) => ({
    id: `${index < 6 ? 'A' : 'B'}-${index % 6 + 1}`,
    vehicleName: '',
    vehicleNumber: '',
    entryTime: null
  })
)

function loadData(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    return Array.isArray(data) ? data : fallback
  } catch {
    return fallback
  }
}

function SmartParking({ vehicles = [], accountName }) {
  const slotsKey = moduleStorageKey('autocare_parking_slots', accountName)
  const historyKey = moduleStorageKey('autocare_parking_history', accountName)

  const [slots, setSlots] = useState(() =>
    loadData(slotsKey, initialSlots)
  )

  const [history, setHistory] = useState(() =>
    loadData(historyKey, [])
  )

  const [selectedSlot, setSelectedSlot] = useState('')
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(
        slotsKey,
        JSON.stringify(slots)
      )

      localStorage.setItem(
        historyKey,
        JSON.stringify(history)
      )
    } catch {
      setError('Unable to save parking data.')
    }
  }, [slots, history, slotsKey, historyKey])

  const occupiedSlots = slots.filter(
    (slot) => slot.entryTime !== null
  )

  const availableSlots =
    slots.length - occupiedSlots.length

  const occupancyRate = slots.length
    ? Math.round(
        occupiedSlots.length / slots.length * 100
      )
    : 0

  const totalRevenue = history.reduce(
    (total, item) => total + item.fee,
    0
  )

  const currentSlot = slots.find(
    (slot) => slot.id === selectedSlot
  )

  const selectedVehicle = vehicles.find(
    (vehicle) => vehicle.number === vehicleNumber
  )

  const formatDate = (value) => {
    if (!value) return '-'

    return new Date(value).toLocaleString('en-IN')
  }

  const formatDuration = (milliseconds) => {

    const seconds = Math.max(
      0,
      Math.floor(milliseconds / 1000)
    )

    const hours = Math.floor(seconds / 3600)

    const minutes = Math.floor(
      (seconds % 3600) / 60
    )

    const remainingSeconds = seconds % 60

    return `${hours}h ${minutes}m ${remainingSeconds}s`
  }

  const calculateFee = (entryTime, exitTime) => {

    const duration = Math.max(
      0,
      exitTime - entryTime
    )

    const hours = Math.max(
      1,
      Math.ceil(duration / 3600000)
    )

    return hours * PARKING_RATE
  }

  const selectSlot = (id) => {
    setSelectedSlot(id)
    setMessage('')
    setError('')
  }

  const allocateParking = (e) => {

    e.preventDefault()

    setMessage('')
    setError('')

    if (!selectedVehicle || !currentSlot) {
      setError('Please select a vehicle and parking slot.')
      return
    }

    if (currentSlot.entryTime !== null) {
      setError('This parking slot is already occupied.')
      return
    }

    const alreadyParked = slots.some(
      (slot) =>
        slot.vehicleNumber === vehicleNumber &&
        slot.entryTime !== null
    )

    if (alreadyParked) {
      setError('This vehicle is already parked.')
      return
    }

    const entryTime = Date.now()

    setSlots((previous) =>
      previous.map((slot) =>
        slot.id === selectedSlot
          ? {
              ...slot,
              vehicleName: selectedVehicle.name,
              vehicleNumber: selectedVehicle.number,
              entryTime
            }
          : slot
      )
    )

    setNow(entryTime)

    setMessage(
      `Parking slot ${selectedSlot} allocated successfully.`
    )

    setVehicleNumber('')
    setSelectedSlot('')
  }

  const releaseParking = (slotId) => {

    const slot = slots.find(
      (item) => item.id === slotId
    )

    if (!slot || slot.entryTime === null) {
      return
    }

    if (!window.confirm(
      `Complete parking for ${slot.vehicleName}?`
    )) {
      return
    }

    const exitTime = Date.now()

    const fee = calculateFee(
      slot.entryTime,
      exitTime
    )

    const record = {
      id: crypto.randomUUID(),
      reference:
        'PK-' + crypto.randomUUID().slice(0, 8),
      slotId: slot.id,
      vehicleName: slot.vehicleName,
      vehicleNumber: slot.vehicleNumber,
      entryTime: slot.entryTime,
      exitTime,
      duration: Math.max(
        0,
        exitTime - slot.entryTime
      ),
      fee
    }

    setHistory((previous) => [
      record,
      ...previous
    ])

    setSlots((previous) =>
      previous.map((item) =>
        item.id === slotId
          ? {
              ...item,
              vehicleName: '',
              vehicleNumber: '',
              entryTime: null
            }
          : item
      )
    )

    setSelectedSlot('')
    setError('')

    setMessage(
      `Slot ${slotId} released. Demo parking fee: ₹${fee}`
    )
  }

  const deleteHistory = (id) => {

    if (window.confirm('Delete this parking record?')) {

      setHistory((previous) =>
        previous.filter((item) => item.id !== id)
      )

    }
  }

  const stats = [
    {
      title: 'Total Parking Slots',
      value: slots.length,
      icon: 'parking',
      color: 'blue'
    },
    {
      title: 'Available Slots',
      value: availableSlots,
      icon: 'check',
      color: 'green'
    },
    {
      title: 'Occupied Slots',
      value: occupiedSlots.length,
      icon: 'car',
      color: 'red'
    },
    {
      title: 'Occupancy Rate',
      value: `${occupancyRate}%`,
      icon: 'chart',
      color: 'purple'
    }
  ]

  const renderSlot = (slot) => (

    <button
      type="button"
      key={slot.id}
      className={`sp-slot ${
        slot.entryTime !== null
          ? 'occupied'
          : 'available'
      } ${
        selectedSlot === slot.id
          ? 'selected'
          : ''
      }`}
      onClick={() => selectSlot(slot.id)}
      aria-pressed={selectedSlot === slot.id}
    >

      <strong>{slot.id}</strong>

      <span className="sp-slot-icon">
        <Icon name={slot.entryTime !== null ? 'car' : 'parking'} />
      </span>

      <small>
        {slot.entryTime !== null
          ? 'Occupied'
          : 'Available'}
      </small>

      {slot.entryTime !== null && (
        <small className="sp-slot-number">
          {slot.vehicleNumber}
        </small>
      )}

    </button>
  )

  return (

    <div className="sp-page">

      <header className="sp-header">

        <div>
          <h1 className="icon-heading"><Icon name="parking" /> AI Smart Parking Detection</h1>
          <p>
            Intelligent parking space management system
          </p>
        </div>

        <span className="sp-demo-badge">
          <Icon name="dot" /> Simulation Mode
        </span>

      </header>

      <div className="sp-notice">
        Prototype Mode: Parking occupancy is updated
        manually through this application. This is not
        live CCTV detection or a real parking reservation.
      </div>

      <section className="sp-stats">

        {stats.map((item) => (

          <div
            className="sp-stat-card"
            key={item.title}
          >

            <div className={`sp-icon ${item.color}`}>
              <Icon name={item.icon} />
            </div>

            <p>{item.title}</p>

            <h2>{item.value}</h2>

          </div>

        ))}

      </section>

      <section className="sp-panel">

        <div className="sp-panel-header">

          <div>
            <h2>Smart Parking Layout</h2>
            <p>Select a parking slot from the layout</p>
          </div>

          <span className="sp-rate">
            ₹{PARKING_RATE} / Hour
          </span>

        </div>

        <div className="sp-legend">

          <span>
            <i className="sp-green-dot" />
            Available
          </span>

          <span>
            <i className="sp-red-dot" />
            Occupied
          </span>

          <span>
            <i className="sp-blue-dot" />
            Selected
          </span>

        </div>

        <div className="sp-parking-area">

          <h3>ZONE A</h3>

          <div className="sp-slot-grid">

            {slots
              .filter((slot) => slot.id.startsWith('A'))
              .map(renderSlot)}

          </div>

          <div className="sp-road">

            <span>ENTRANCE →</span>

            <div className="sp-road-line" />

            <span><Icon name="arrow" /> EXIT</span>

          </div>

          <div className="sp-slot-grid">

            {slots
              .filter((slot) => slot.id.startsWith('B'))
              .map(renderSlot)}

          </div>

          <h3>ZONE B</h3>

        </div>

        <div className="sp-occupancy">

          <div className="sp-occupancy-label">

            <strong>Parking Occupancy</strong>

            <span>{occupancyRate}%</span>

          </div>

          <div className="sp-progress">

            <div
              style={{
                width: `${occupancyRate}%`
              }}
            />

          </div>

          <p>
            {availableSlots} of {slots.length}
            {' '}parking slots available
          </p>

        </div>

      </section>

      <section className="sp-panel">

        <h2>Parking Allocation</h2>

        <p className="sp-muted">
          Select your vehicle and allocate a parking slot
        </p>

        <form onSubmit={allocateParking}>

          <div className="sp-form-grid">

            <div>

              <label>Select Vehicle</label>

              <select
                value={vehicleNumber}
                onChange={(e) =>
                  setVehicleNumber(e.target.value)
                }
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

              <label>Selected Parking Slot</label>

              <input
                value={selectedSlot}
                placeholder="Select a slot from layout"
                readOnly
              />

            </div>

            <div>

              <label>Parking Status</label>

              <input
                value={
                  currentSlot
                    ? currentSlot.entryTime !== null
                      ? 'Occupied'
                      : 'Available'
                    : ''
                }
                placeholder="Parking status"
                readOnly
              />

            </div>

            <div>

              <label>Demo Parking Rate</label>

              <input
                value={`₹${PARKING_RATE} / Hour`}
                readOnly
              />

            </div>

          </div>

          {message && (

            <div className="sp-success" role="status">
              {message}
            </div>

          )}

          {error && (

            <div className="sp-error" role="alert">
              {error}
            </div>

          )}

          <button
            type="submit"
            className="sp-primary sp-allocate"
            disabled={
              !selectedSlot ||
              !vehicleNumber ||
              currentSlot?.entryTime !== null
            }
          >
            <Icon name="parking" /> Allocate Parking Slot
          </button>

          {vehicles.length === 0 && (

            <p className="sp-muted">
              Register a vehicle in My Vehicles first.
            </p>

          )}

        </form>

      </section>

      <section className="sp-panel">

        <h2>Currently Parked Vehicles</h2>

        <p className="sp-muted">
          Monitor active parking sessions
        </p>

        {occupiedSlots.length === 0 ? (

          <div className="sp-empty">

            <span><Icon name="car" /></span>

            <h3>No Parked Vehicles</h3>

            <p>Allocate a parking slot to get started.</p>

          </div>

        ) : (

          <div className="sp-active-grid">

            {occupiedSlots.map((slot) => (

              <div
                className="sp-active-card"
                key={slot.id}
              >

                <div className="sp-active-header">

                  <span><Icon name="car" /></span>

                  <strong>Slot {slot.id}</strong>

                  <span className="sp-occupied-badge">
                    Occupied
                  </span>

                </div>

                <h3>{slot.vehicleName}</h3>

                <p>{slot.vehicleNumber}</p>

                <div className="sp-detail">

                  <span>Entry Time</span>

                  <strong>
                    {formatDate(slot.entryTime)}
                  </strong>

                </div>

                <div className="sp-detail">

                  <span>Parking Duration</span>

                  <strong>
                    {formatDuration(now - slot.entryTime)}
                  </strong>

                </div>

                <div className="sp-detail">

                  <span>Estimated Fee</span>

                  <strong className="sp-price">
                    ₹{calculateFee(slot.entryTime, now)}
                  </strong>

                </div>

                <button
                  className="sp-release"
                  onClick={() =>
                    releaseParking(slot.id)
                  }
                >
                  Complete Parking & Release Slot
                </button>

              </div>

            ))}

          </div>

        )}

      </section>

      <section className="sp-panel">

        <div className="sp-panel-header">

          <div>

            <h2>Parking History</h2>

            <p>
              View completed parking sessions
            </p>

          </div>

          <div className="sp-revenue">

            <small>Recorded Demo Fees</small>

            <h2>
              ₹{totalRevenue.toLocaleString('en-IN')}
            </h2>

          </div>

        </div>

        {history.length === 0 ? (

          <div className="sp-empty">

            <span><Icon name="clipboard" /></span>

            <h3>No Parking History</h3>

            <p>Completed sessions will appear here.</p>

          </div>

        ) : (

          <div className="sp-table-wrap">

            <table className="sp-table">

              <thead>

                <tr>
                  <th>Reference</th>
                  <th>Vehicle</th>
                  <th>Slot</th>
                  <th>Entry Time</th>
                  <th>Exit Time</th>
                  <th>Duration</th>
                  <th>Fee</th>
                  <th>Status</th>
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

                    <td>{item.slotId}</td>

                    <td>{formatDate(item.entryTime)}</td>

                    <td>{formatDate(item.exitTime)}</td>

                    <td>
                      {formatDuration(item.duration)}
                    </td>

                    <td className="sp-price">
                      ₹{item.fee}
                    </td>

                    <td>

                      <span className="sp-completed">
                        Completed
                      </span>

                    </td>

                    <td>

                      <button
                        className="sp-delete"
                        onClick={() =>
                          deleteHistory(item.id)
                        }
                      >
                        Delete
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      <div className="sp-notice">
        Demo billing: ₹30 per started hour, with a minimum
        charge of ₹30. No actual payment is collected.
        Parking records are stored in this browser only.
      </div>

    </div>

  )
}

export default SmartParking
