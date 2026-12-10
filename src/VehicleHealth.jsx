import Icon from './Icon'
import { useState } from 'react'
import './VehicleHealth.css'

function VehicleHealth({ vehicles = [] }) {

  const [selected, setSelected] = useState('')
  const [result, setResult] = useState(null)

  const vehicle = vehicles.find(
    (v) => v.number === selected
  )

  const limitScore = (score) => {
    return Math.max(0, Math.min(100, Math.round(score)))
  }

  const analyzeHealth = () => {

    if (!vehicle) {
      alert('Please select a vehicle')
      return
    }

    const year = Number(vehicle.year)
    const currentYear = new Date().getFullYear()
    const age = currentYear - year
    const mileage = Number(vehicle.mileage)

    if (
      !Number.isInteger(year) ||
      year < 1900 ||
      year > currentYear ||
      String(vehicle.mileage ?? '').trim() === '' ||
      !Number.isFinite(mileage) ||
      mileage < 0
    ) {
      alert('Please check vehicle details')
      return
    }

    // Illustrative demo calculation only

    const engine = limitScore(
      100 - age * 2 - mileage / 10000
    )

    const battery = limitScore(
      100 - age * 3 - mileage / 20000
    )

    const tyres = limitScore(
      100 - age * 2 - mileage / 5000
    )

    const brakes = limitScore(
      100 - age * 1.5 - mileage / 8000
    )

    const transmission = limitScore(
      100 - age * 2 - mileage / 12000
    )

    const components = [
      {
        name: vehicle.fuel === 'Electric'
          ? 'Electric Motor'
          : 'Engine',
        icon: 'settings',
        score: engine
      },
      {
        name: 'Battery',
        icon: 'battery',
        score: battery
      },
      {
        name: 'Tyres',
        icon: 'wheel',
        score: tyres
      },
      {
        name: 'Brakes',
        icon: 'tool',
        score: brakes
      },
      {
        name: 'Transmission',
        icon: 'settings',
        score: transmission
      }
    ]

    const overall = Math.round(
      components.reduce(
        (total, item) => total + item.score,
        0
      ) / components.length
    )

    setResult({
      name: vehicle.name,
      number: vehicle.number,
      year,
      fuel: vehicle.fuel,
      age,
      mileage,
      overall,
      components
    })
  }

  const getColor = (score) => {
    if (score >= 80) return '#22c55e'
    if (score >= 60) return '#f59e0b'
    return '#ef4444'
  }

  return (

    <div className="vh-page">

      <header className="vh-header">
        <h1 className="icon-heading"><Icon name="activity" /> AI Vehicle Health</h1>
        <p>
          Dynamic vehicle health demonstration
        </p>
      </header>

      <div className="vh-demo-warning">
        <Icon name="warning" /> Demo Mode: Scores are calculated using
        illustrative age and mileage formulas.
        They are not actual vehicle diagnostics
        or safety assessments.
      </div>

      <section className="vh-panel">

        <h2>Select Your Vehicle</h2>

        <select
          value={selected}
          onChange={(e) => {
            setSelected(e.target.value)
            setResult(null)
          }}
        >

          <option value="">
            -- Select Vehicle --
          </option>

          {vehicles.map((v, index) => (

            <option
              key={index}
              value={v.number}
            >
              {v.name} - {v.number}
            </option>

          ))}

        </select>

        <button
          className="vh-button"
          onClick={analyzeHealth}
        >
          Analyze Vehicle
        </button>

        {vehicles.length === 0 && (
          <p>Please add a vehicle first.</p>
        )}

      </section>

      {result && (

        <>

          <section className="vh-panel vh-profile">

            <div className="vh-car-image">
              <Icon name="car" />
            </div>

            <div>

              <h2>{result.name}</h2>

              <p>
                {result.year} Model • {result.fuel}
              </p>

              <p>
                Registration: {result.number}
              </p>

              <p>
                Vehicle Age: {result.age} Years
              </p>

              <p>
                Odometer: {
                  result.mileage.toLocaleString('en-IN')
                } km
              </p>

            </div>

          </section>

          <section className="vh-result-grid">

            <div className="vh-panel vh-overall">

              <h2>Overall Health Score</h2>

              <div
                className="vh-health-ring"
                style={{
                  background: `conic-gradient(
                    ${getColor(result.overall)}
                    ${result.overall}%,
                    #e2e8f0 0
                  )`
                }}
              >

                <div className="vh-ring-inner">

                  <strong
                    style={{
                      color: getColor(result.overall)
                    }}
                  >
                    {result.overall}%
                  </strong>

                  <small>Demo Score</small>

                </div>

              </div>

              <p>
                Simulated age and mileage score
              </p>

            </div>

            <div className="vh-panel">

              <h2>Component Health</h2>

              {result.components.map((item) => (

                <div
                  className="vh-progress-item"
                  key={item.name}
                >

                  <div className="vh-progress-header">

                    <span>
                      <Icon name={item.icon} /> {item.name}
                    </span>

                    <strong>
                      {item.score}%
                    </strong>

                  </div>

                  <div className="vh-progress-track">

                    <div
                      className="vh-progress-fill"
                      style={{
                        width: `${item.score}%`,
                        background: getColor(item.score)
                      }}
                    />

                  </div>

                </div>

              ))}

            </div>

          </section>

          <section className="vh-panel">

            <h2>Vehicle Information</h2>

            <div className="vh-component">
              <strong>Vehicle Model</strong>
              <span>{result.name}</span>
            </div>

            <div className="vh-component">
              <strong>Vehicle Age</strong>
              <span>{result.age} Years</span>
            </div>

            <div className="vh-component">
              <strong>Total Kilometres</strong>
              <span>{result.mileage} km</span>
            </div>

            <div className="vh-component">
              <strong>Fuel Type</strong>
              <span>{result.fuel}</span>
            </div>

            <div className="vh-component">
              <strong>Analysis Method</strong>
              <span>Rule-Based Demo</span>
            </div>

          </section>

          <section className="vh-panel">

            <h2><Icon name="idea" /> Vehicle Health Insights</h2>

            <div className="vh-recommendation">
              Follow the manufacturer's maintenance
              schedule for your vehicle model.
            </div>

            <div className="vh-recommendation">
              Keep your service history and odometer
              readings updated.
            </div>

            <div className="vh-recommendation">
              Actual component condition requires
              professional inspection and diagnostic data.
            </div>

            <p className="vh-note">
              These scores are demonstration values.
              Do not use them to determine whether
              a vehicle is safe to drive.
            </p>

          </section>

        </>

      )}

    </div>

  )
}

export default VehicleHealth