import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'

import { useState, useEffect } from 'react'
import './DamageDetection.css'
import workshopPhoto from './assets/workshop.png'

const damageTypes = [
  'Scratch',
  'Dent',
  'Crack',
  'Paint Damage',
  'Bumper Damage',
  'Glass Damage',
  'Other Damage'
]

const damageLocations = [
  'Front Bumper',
  'Rear Bumper',
  'Front Door',
  'Rear Door',
  'Bonnet',
  'Roof',
  'Windshield',
  'Side Mirror',
  'Other Location'
]

const initialForm = {
  vehicle: '',
  type: '',
  location: '',
  severity: '',
  notes: ''
}

function DamageDetection({ vehicles = [], accountName }) {
  const storageKey = moduleStorageKey('autocare_damage', accountName)

  const [form, setForm] = useState(initialForm)
  const [image, setImage] = useState('')
  const [imageName, setImageName] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [inputKey, setInputKey] = useState(0)
  const [error, setError] = useState('')

  const [reports, setReports] = useState(() => {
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
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(reports)
      )
    } catch {
      setError(
        'Browser storage is full. New reports may not be saved after refresh.'
      )
    }
  }, [reports, storageKey])

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }))

    setResult(null)
  }

  const uploadImage = (file) => {

    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp']
      .includes(file.type)) {
      setError('Please upload a JPG, PNG or WEBP image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be below 5 MB.')
      return
    }

    setError('')
    setLoading(true)
    setResult(null)

    const reader = new FileReader()

    reader.onload = () => {

      const photo = new Image()

      photo.onload = () => {

        const canvas = document.createElement('canvas')

        const scale = Math.min(
          1,
          800 / Math.max(photo.width, photo.height)
        )

        canvas.width = Math.max(
          1,
          Math.round(photo.width * scale)
        )

        canvas.height = Math.max(
          1,
          Math.round(photo.height * scale)
        )

        const context = canvas.getContext('2d')

        context.fillStyle = '#ffffff'
        context.fillRect(
          0, 0, canvas.width, canvas.height
        )

        context.drawImage(
          photo,
          0,
          0,
          canvas.width,
          canvas.height
        )

        setImage(canvas.toDataURL('image/jpeg', 0.65))
        setImageName(file.name)
        setLoading(false)
      }

      photo.onerror = () => {
        setError('Unable to read this image.')
        setLoading(false)
      }

      photo.src = reader.result
    }

    reader.onerror = () => {
      setError('Image upload failed.')
      setLoading(false)
    }

    reader.readAsDataURL(file)
  }

  const removeImage = () => {
    setImage('')
    setImageName('')
    setInputKey((previous) => previous + 1)
    setResult(null)
  }

  const resetForm = () => {
    setForm(initialForm)
    removeImage()
    setError('')
  }

  const generateReport = (e) => {

    e.preventDefault()

    const selectedVehicle = vehicles.find(
      (vehicle) => vehicle.number === form.vehicle
    )

    if (!selectedVehicle || !image) {
      setError('Please select a vehicle and upload an image.')
      return
    }

    if (!form.type || !form.location || !form.severity) {
      setError('Please select all damage details.')
      return
    }

    const estimates = {
      Minor: '₹1,000 - ₹5,000',
      Moderate: '₹5,000 - ₹15,000',
      Severe: 'Professional quotation required'
    }

    const recommendations = {
      Minor: 'Arrange a professional damage inspection.',
      Moderate: 'Request a detailed workshop inspection and repair quotation.',
      Severe: 'Avoid further driving until the vehicle has been professionally assessed.'
    }

    const report = {
      id: crypto.randomUUID(),
      reference: 'DM-' + crypto.randomUUID().slice(0, 8),
      vehicleName: selectedVehicle.name,
      vehicleNumber: selectedVehicle.number,
      image,
      imageName,
      type: form.type,
      location: form.location,
      severity: form.severity,
      notes: form.notes,
      estimate: estimates[form.severity],
      recommendation: recommendations[form.severity],
      date: new Date().toLocaleString('en-IN')
    }

    setResult(report)
    setReports((previous) => [report, ...previous])
    setError('')
  }

  const deleteReport = (id) => {
    if (window.confirm('Delete this damage report?')) {

      setReports((previous) =>
        previous.filter((report) => report.id !== id)
      )

      if (result?.id === id) {
        setResult(null)
      }
    }
  }

  const stats = [
    {
      title: 'Total Reports',
      icon: 'clipboard',
      color: 'blue',
      value: reports.length
    },
    {
      title: 'Minor Damage',
      icon: 'car',
      color: 'green',
      value: reports.filter(
        (r) => r.severity === 'Minor'
      ).length
    },
    {
      title: 'Moderate Damage',
      icon: 'warning',
      color: 'orange',
      value: reports.filter(
        (r) => r.severity === 'Moderate'
      ).length
    },
    {
      title: 'Severe Damage',
      icon: 'bell',
      color: 'red',
      value: reports.filter(
        (r) => r.severity === 'Severe'
      ).length
    }
  ]

  return (
    <div className="dd-page">

      <header className="dd-header">
        <div>
          <h1 className="icon-heading"><Icon name="camera" /> AI Car Damage Detection</h1>
          <p>Intelligent vehicle damage reporting</p>
        </div>

        <button
          className="dd-primary"
          onClick={resetForm}
          disabled={loading}
        >
          <Icon name="plus" /> New Report
        </button>
      </header>

      <div className="dd-notice">
        Prototype Mode: Damage details are manually
        selected. Automatic AI image detection is
        not connected yet.
      </div>

      <section className="dd-stats">

        {stats.map((item) => (

          <div
            className="dd-stat-card"
            key={item.title}
          >

            <div className={`dd-icon ${item.color}`}>
              <Icon name={item.icon} />
            </div>

            <p>{item.title}</p>
            <h2>{item.value}</h2>

          </div>

        ))}

      </section>

      <div className="module-layout">
        <div className="module-workspace">
          <form onSubmit={generateReport}>

            <section className="dd-panel">

              <h2>Upload Vehicle Image</h2>

              <div className="dd-upload-grid">

                <div>

                  {!image ? (

                    <div
                      className="dd-upload"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault()
                        if (!loading) {
                          uploadImage(e.dataTransfer.files[0])
                        }
                      }}
                    >

                      <span className="dd-upload-icon">
                        <Icon name="upload" />
                      </span>

                      <h3>Upload Car Damage Image</h3>

                      <p>
                        Drag and drop or choose an image
                      </p>

                      <small>
                        JPG, PNG, WEBP — Maximum 5 MB
                      </small>

                      <label className="dd-primary dd-file-label">

                        {loading
                          ? 'Processing Image...'
                          : 'Choose Image'}

                        <input
                          key={inputKey}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={loading}
                          onChange={(e) =>
                            uploadImage(e.target.files[0])
                          }
                        />

                      </label>

                    </div>

                  ) : (

                    <div className="dd-preview">

                      <img
                        src={image}
                        alt="Uploaded vehicle damage"
                      />

                      <div className="dd-preview-footer">

                        <span>{imageName}</span>

                        <button
                          type="button"
                          className="dd-delete"
                          onClick={removeImage}
                        >
                          Remove
                        </button>

                      </div>

                    </div>

                  )}

                </div>

                <div className="dd-form">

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

                  <label>Observed Damage Type</label>

                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      -- Select Damage Type --
                    </option>

                    {damageTypes.map((type) => (
                      <option key={type}>{type}</option>
                    ))}

                  </select>

                  <label>Damage Location</label>

                  <select
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      -- Select Location --
                    </option>

                    {damageLocations.map((location) => (
                      <option key={location}>
                        {location}
                      </option>
                    ))}

                  </select>

                  <label>Reported Damage Severity</label>

                  <select
                    name="severity"
                    value={form.severity}
                    onChange={handleChange}
                    required
                  >

                    <option value="">
                      -- Select Severity --
                    </option>

                    <option>Minor</option>
                    <option>Moderate</option>
                    <option>Severe</option>

                  </select>

                </div>

              </div>

              <div className="dd-form">

                <label>Additional Damage Description</label>

                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Describe the visible vehicle damage..."
                  rows="4"
                />

              </div>

              {error && (
                <div className="dd-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="dd-primary dd-analyze"
                disabled={loading || vehicles.length === 0}
              >
                <Icon name="camera" /> Generate Damage Report
              </button>

              {vehicles.length === 0 && (
                <p className="dd-muted">
                  Please register a vehicle in My Vehicles first.
                </p>
              )}

            </section>

          </form>

          {result && (

            <section className="dd-panel">

              <div className="dd-result-header">

                <div>
                  <h2>Damage Analysis Report</h2>
                  <p>{result.reference}</p>
                </div>

                <span
                  className={
                    `dd-severity ${result.severity.toLowerCase()}`
                  }
                >
                  {result.severity}
                </span>

              </div>

              <div className="dd-result-grid">

                <img
                  className="dd-result-image"
                  src={result.image}
                  alt="Vehicle damage report"
                />

                <div>

                  <div className="dd-detail">
                    <span>Vehicle</span>
                    <strong>{result.vehicleName}</strong>
                  </div>

                  <div className="dd-detail">
                    <span>Registration Number</span>
                    <strong>{result.vehicleNumber}</strong>
                  </div>

                  <div className="dd-detail">
                    <span>Damage Type</span>
                    <strong>{result.type}</strong>
                  </div>

                  <div className="dd-detail">
                    <span>Damage Location</span>
                    <strong>{result.location}</strong>
                  </div>

                  <div className="dd-detail">
                    <span>Reported Severity</span>
                    <strong>{result.severity}</strong>
                  </div>

                  <div className="dd-cost">
                    <p>Illustrative Repair Estimate</p>
                    <h2>{result.estimate}</h2>
                  </div>

                </div>

              </div>

              <div className="dd-recommendation">

                <h3>Inspection Recommendation</h3>
                <p>{result.recommendation}</p>

              </div>

              {result.notes && (

                <div className="dd-recommendation">

                  <h3>Additional Notes</h3>
                  <p>{result.notes}</p>

                </div>

              )}

              <div className="dd-notice">
                This report uses manually entered damage
                information and illustrative cost ranges.
                It is not an AI diagnosis, verified repair
                quotation or vehicle safety certification.
              </div>

            </section>

          )}

        </div>
        <div className="module-records">
          <img className="module-photo" src={workshopPhoto} alt="" />
          <section className="dd-panel">

          <h2>Damage Report History</h2>

          <p className="dd-muted">
            View and manage previous damage reports
          </p>

          {reports.length === 0 ? (

            <div className="dd-empty">
              <span><Icon name="clipboard" /></span>
              <h3>No Damage Reports</h3>
              <p>Upload an image to create your first report.</p>
            </div>

          ) : (

            <div className="dd-table-wrap">

              <table className="dd-table">

                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Vehicle</th>
                    <th>Damage Type</th>
                    <th>Location</th>
                    <th>Severity</th>
                    <th>Estimate</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {reports.map((report) => (

                    <tr key={report.id}>

                      <td>
                        <img
                          className="dd-thumbnail"
                          src={report.image}
                          alt="Reported damage"
                        />
                      </td>

                      <td>
                        <strong>{report.vehicleName}</strong>
                        <small>{report.date}</small>
                      </td>

                      <td>{report.type}</td>

                      <td>{report.location}</td>

                      <td>
                        <span
                          className={
                            `dd-severity ${report.severity.toLowerCase()}`
                          }
                        >
                          {report.severity}
                        </span>
                      </td>

                      <td>{report.estimate}</td>

                      <td>

                        <div className="dd-actions">

                          <button
                            className="dd-view"
                            onClick={() => setResult(report)}
                          >
                            View
                          </button>

                          <button
                            className="dd-delete"
                            onClick={() =>
                              deleteReport(report.id)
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

export default DamageDetection
