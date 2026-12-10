import Icon from './Icon'
import { useState } from 'react'

function csvCell(value) {
  const text = String(value ?? '')
  const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text
  return '"' + safe.replaceAll('"', '""') + '"'
}

export default function DashboardReport({ api }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function download() {
    setBusy(true)
    setError('')
    try {
      const [vehicles, maintenance] = await Promise.all([api.call('vehicles'), api.call('maintenance')])
      const rows = [
        ['Record type', 'Vehicle', 'Registration', 'Odometer (km)', 'Service', 'Service date', 'Cost (INR)', 'Status'],
        ...vehicles.map(vehicle => ['Vehicle', vehicle.name, vehicle.number, vehicle.mileage, '', '', '', '']),
        ...maintenance.map(record => ['Maintenance', record.vehicleLabel, '', '', record.service, record.date, record.cost, record.status]),
      ]
      const csv = rows.map(row => row.map(csvCell).join(',')).join('\r\n')
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'autocare-garage-report.csv'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  if (!api) return null

  return (
    <div className="panel overview-card">
      <h2>Reports</h2>
      <strong>Garage report</strong>
      <p>Export vehicle and maintenance records.</p>
      <button className="overview-link" disabled={busy} onClick={download}>
        {busy ? 'Preparing…' : 'Download CSV'} <span aria-hidden="true"><Icon name="download" /></span>
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
