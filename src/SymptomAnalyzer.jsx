import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'

import { useState, useEffect } from 'react'
import './SymptomAnalyzer.css'
import workshopPhoto from './assets/workshop.png'

const symptomData = [
  {
    id: 1,
    icon: 'key',
    name: 'Engine Starting Problem',
    cause: 'Possible battery, starter or electrical system issue.',
    priority: 'Inspection Required',
    recommendation: 'Arrange a battery and starting system inspection.'
  },
  {
    id: 2,
    icon: 'sound',
    name: 'Unusual Engine Noise',
    cause: 'Possible mechanical or engine component issue.',
    priority: 'Urgent Inspection',
    recommendation: 'Arrange a professional engine inspection.'
  },
  {
    id: 3,
    icon: 'fuel',
    name: 'Low Fuel Efficiency',
    cause: 'Possible maintenance, tyre condition or fuel system factors.',
    priority: 'Inspection Required',
    recommendation: 'Request a fuel efficiency and maintenance assessment.'
  },
  {
    id: 4,
    icon: 'temperature',
    name: 'Engine Overheating',
    cause: 'Possible cooling system malfunction.',
    priority: 'Critical',
    recommendation: 'Stop driving safely and arrange professional roadside assistance.'
  },
  {
    id: 5,
    icon: 'warning',
    name: 'Brake Noise',
    cause: 'Possible brake component wear or malfunction.',
    priority: 'Critical',
    recommendation: 'Arrange professional brake inspection before further driving.'
  },
  {
    id: 6,
    icon: 'battery',
    name: 'Battery Warning',
    cause: 'Possible battery or charging system malfunction.',
    priority: 'Urgent Inspection',
    recommendation: 'Arrange professional electrical system inspection.'
  },
  {
    id: 7,
    icon: 'car',
    name: 'Excessive Vibration',
    cause: 'Possible tyre, wheel or mechanical component issue.',
    priority: 'Urgent Inspection',
    recommendation: 'Arrange a professional vehicle inspection.'
  },
  {
    id: 8,
    icon: 'snow',
    name: 'AC Cooling Problem',
    cause: 'Possible air-conditioning system malfunction.',
    priority: 'Inspection Required',
    recommendation: 'Arrange an air-conditioning system inspection.'
  },
  {
    id: 9,
    icon: 'idea',
    name: 'Check Engine Light',
    cause: 'Possible engine management or sensor fault.',
    priority: 'Urgent Inspection',
    recommendation: 'Request a professional diagnostic scan.'
  },
  {
    id: 10,
    icon: 'drop',
    name: 'Fluid Leakage',
    cause: 'Possible leakage from a vehicle fluid system.',
    priority: 'Critical',
    recommendation: 'Avoid further driving until professionally assessed.'
  },
  {
    id: 11,
    icon: 'wheel',
    name: 'Steering Problem',
    cause: 'Possible steering or suspension malfunction.',
    priority: 'Critical',
    recommendation: 'Arrange professional assistance before further driving.'
  },
  {
    id: 12,
    icon: 'settings',
    name: 'Gear Shifting Problem',
    cause: 'Possible transmission or clutch system issue.',
    priority: 'Urgent Inspection',
    recommendation: 'Arrange a professional transmission inspection.'
  }
]

function SymptomAnalyzer({ vehicles = [], accountName }) {
  const storageKey = moduleStorageKey('autocare_symptoms', accountName)

  const [vehicle, setVehicle] = useState('')
  const [selectedSymptoms, setSelectedSymptoms] = useState([])
  const [description, setDescription] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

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

  const toggleSymptom = (id) => {
    setSelectedSymptoms((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )

    setResult(null)
  }

  const analyzeSymptoms = () => {

    const selectedVehicle = vehicles.find(
      (item) => item.number === vehicle
    )

    if (!selectedVehicle) {
      alert('Please select a registered vehicle')
      return
    }

    if (selectedSymptoms.length === 0) {
      alert('Please select at least one symptom')
      return
    }

    setLoading(true)
    setResult(null)

    const findings = symptomData.filter(
      (item) => selectedSymptoms.includes(item.id)
    )

    const overallPriority = findings.some(
      (item) => item.priority === 'Critical'
    )
      ? 'Critical'
      : findings.some(
          (item) => item.priority === 'Urgent Inspection'
        )
        ? 'Urgent Inspection'
        : 'Inspection Required'

    const analysis = {
      id: crypto.randomUUID(),
      vehicleName: selectedVehicle.name,
      vehicleNumber: selectedVehicle.number,
      date: new Date().toLocaleString('en-IN'),
      description,
      findings,
      overallPriority
    }

    setResult(analysis)
    setHistory((previous) => [analysis, ...previous])
    setLoading(false)
  }

  const resetForm = () => {
    setVehicle('')
    setSelectedSymptoms([])
    setDescription('')
    setResult(null)
  }

  const deleteHistory = (id) => {
    if (window.confirm('Delete this analysis record?')) {
      setHistory((previous) =>
        previous.filter((item) => item.id !== id)
      )
    }
  }

  const priorityClass = (priority) => {
    if (priority === 'Critical') return 'critical'
    if (priority === 'Urgent Inspection') return 'urgent'
    return 'normal'
  }

  return (
    <div className="sa-page">

      <header className="sa-header">
        <div>
          <h1 className="icon-heading"><Icon name="search" /> AI Vehicle Symptom Analyzer</h1>
          <p>
            Identify possible vehicle issues and
            inspection requirements
          </p>
        </div>

        <button
          className="sa-secondary"
          onClick={resetForm}
        >
          Reset Analysis
        </button>
      </header>

      <section className="sa-stats">

        <div className="sa-stat">
          <span><Icon name="clipboard" /></span>
          <p>Total Analysis</p>
          <h2>{history.length}</h2>
        </div>

        <div className="sa-stat">
          <span><Icon name="car" /></span>
          <p>Registered Vehicles</p>
          <h2>{vehicles.length}</h2>
        </div>

        <div className="sa-stat">
          <span><Icon name="search" /></span>
          <p>Supported Symptoms</p>
          <h2>{symptomData.length}</h2>
        </div>

        <div className="sa-stat">
          <span><Icon name="warning" /></span>
          <p>Critical Reports</p>
          <h2>
            {
              history.filter(
                (item) => item.overallPriority === 'Critical'
              ).length
            }
          </h2>
        </div>

      </section>

      <div className="module-layout">
        <div className="module-workspace">
          <section className="sa-panel">

            <h2>Vehicle Symptom Analysis</h2>

            <label className="sa-label">
              Select Your Vehicle
            </label>

            <select
              value={vehicle}
              onChange={(e) => {
                setVehicle(e.target.value)
                setResult(null)
              }}
            >

              <option value="">
                -- Select Vehicle --
              </option>

              {vehicles.map((item) => (
                <option
                  key={item.number}
                  value={item.number}
                >
                  {item.name} - {item.number}
                </option>
              ))}

            </select>

            {vehicles.length === 0 && (
              <p className="sa-note">
                Please register a vehicle in My Vehicles first.
              </p>
            )}

            <div className="sa-section-heading">
              <h3>Select Vehicle Symptoms</h3>

              <span>
                {selectedSymptoms.length} Selected
              </span>
            </div>

            <div className="sa-symptom-grid">

              {symptomData.map((item) => (

                <button
                  type="button"
                  key={item.id}
                  aria-pressed={
                    selectedSymptoms.includes(item.id)
                  }
                  className={
                    `sa-symptom ${
                      selectedSymptoms.includes(item.id)
                        ? 'selected'
                        : ''
                    }`
                  }
                  onClick={() => toggleSymptom(item.id)}
                >

                  <span className="sa-symptom-icon">
                    <Icon name={item.icon} />
                  </span>

                  <span>{item.name}</span>

                  <span className="sa-check">
                    <Icon name={selectedSymptoms.includes(item.id) ? 'check' : 'circle'} />
                  </span>

                </button>

              ))}

            </div>

            <label className="sa-label">
              Additional Problem Description
            </label>

            <textarea
              rows="5"
              placeholder="Describe your vehicle problem..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value)
                setResult(null)
              }}
            />

            <p className="sa-note">
              Additional description is saved for reference.
              Current analysis uses selected symptoms only.
            </p>

            <button
              className="sa-primary sa-analyze"
              onClick={analyzeSymptoms}
              disabled={loading}
            >
              {loading
                ? 'Analyzing...'
                : <><Icon name="chip" /> Analyze Vehicle Symptoms</>}
            </button>

          </section>

          {result && (

            <section className="sa-panel">

              <div className="sa-result-header">

                <div>
                  <h2>Analysis Results</h2>

                  <p>
                    {result.vehicleName} -
                    {' '}{result.vehicleNumber}
                  </p>
                </div>

                <span
                  className={
                    `sa-priority ${
                      priorityClass(result.overallPriority)
                    }`
                  }
                >
                  {result.overallPriority}
                </span>

              </div>

              <div className="sa-result-summary">

                <h3>Analysis Summary</h3>

                <p>
                  {result.findings.length} reported symptom(s)
                  matched the prototype knowledge base.
                </p>

                <p>
                  Inspection Priority:
                  {' '}<strong>{result.overallPriority}</strong>
                </p>

              </div>

              <div className="sa-result-grid">

                {result.findings.map((item) => (

                  <article
                    className="sa-result-card"
                    key={item.id}
                  >

                    <div className="sa-result-title">
                      <span><Icon name={item.icon} /></span>
                      <h3>{item.name}</h3>
                    </div>

                    <span
                      className={
                        `sa-priority ${
                          priorityClass(item.priority)
                        }`
                      }
                    >
                      {item.priority}
                    </span>

                    <h4>Possible Cause</h4>
                    <p>{item.cause}</p>

                    <h4>Recommendation</h4>
                    <p>{item.recommendation}</p>

                  </article>

                ))}

              </div>

              {result.description && (
                <div className="sa-description">
                  <h3>Additional Notes</h3>
                  <p>{result.description}</p>
                </div>
              )}

              <div className="sa-warning">
                <Icon name="warning" /> This is a rule-based prototype.
                Results are possible causes, not confirmed
                diagnoses or proof that a vehicle is safe.
                Consult a qualified mechanic.
              </div>

            </section>

          )}

        </div>
        <div className="module-records">
          <img className="module-photo" src={workshopPhoto} alt="" />
          <section className="sa-panel">

          <h2>Analysis History</h2>

          <p className="sa-subtitle">
            View previously analyzed vehicle symptoms
          </p>

          {history.length === 0 ? (

            <div className="sa-empty">
              <span><Icon name="clipboard" /></span>
              <h3>No Analysis Records</h3>
              <p>Analyze vehicle symptoms to create a record.</p>
            </div>

          ) : (

            <div className="sa-table-wrap">

              <table className="sa-table">

                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Date</th>
                    <th>Symptoms</th>
                    <th>Priority</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {history.map((item) => (

                    <tr key={item.id}>

                      <td>
                        <strong>{item.vehicleName}</strong>
                        <small>{item.vehicleNumber}</small>
                      </td>

                      <td>{item.date}</td>

                      <td>
                        {item.findings
                          .map((finding) => finding.name)
                          .join(', ')}
                      </td>

                      <td>
                        <span
                          className={
                            `sa-priority ${
                              priorityClass(item.overallPriority)
                            }`
                          }
                        >
                          {item.overallPriority}
                        </span>
                      </td>

                      <td>
                        <div className="sa-actions">

                          <button
                            className="sa-view"
                            onClick={() => setResult(item)}
                          >
                            View
                          </button>

                          <button
                            className="sa-delete"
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

export default SymptomAnalyzer
