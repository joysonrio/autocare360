import Icon from './Icon'
import { moduleStorageKey } from './moduleStorage'

import { useState, useEffect } from 'react'
import './PartsCompatibility.css'
import workshopPhoto from './assets/workshop.png'

// Demonstration catalogue - not verified OEM data

const partsCatalogue = [
  {
    id: 'DEMO-001',
    name: 'Air Filter',
    category: 'Engine Parts',
    model: 'Hyundai i20',
    from: 2020,
    to: 2026,
    fuel: 'Petrol',
    price: 650,
    brand: 'Sample Brand A',
    icon: 'settings'
  },
  {
    id: 'DEMO-002',
    name: 'Oil Filter',
    category: 'Engine Parts',
    model: 'Hyundai i20',
    from: 2020,
    to: 2026,
    fuel: 'Petrol',
    price: 450,
    brand: 'Sample Brand B',
    icon: 'tool'
  },
  {
    id: 'DEMO-003',
    name: 'Spark Plug',
    category: 'Electrical Parts',
    model: 'Hyundai i20',
    from: 2020,
    to: 2026,
    fuel: 'Petrol',
    price: 350,
    brand: 'Sample Brand A',
    icon: 'bolt'
  },
  {
    id: 'DEMO-004',
    name: 'Battery',
    category: 'Electrical Parts',
    model: 'Hyundai i20',
    from: 2020,
    to: 2026,
    fuel: 'Petrol',
    price: 4500,
    brand: 'Sample Brand C',
    icon: 'battery'
  },
  {
    id: 'DEMO-005',
    name: 'Brake Pad',
    category: 'Brake System',
    model: 'Hyundai i20',
    from: 2020,
    to: 2026,
    fuel: 'Petrol',
    price: 1800,
    brand: 'Sample Brand B',
    icon: 'settings'
  },
  {
    id: 'DEMO-006',
    name: 'Shock Absorber',
    category: 'Suspension System',
    model: 'Hyundai i20',
    from: 2020,
    to: 2026,
    fuel: 'Petrol',
    price: 2800,
    brand: 'Sample Brand C',
    icon: 'nut'
  },
  {
    id: 'DEMO-007',
    name: 'Cabin Filter',
    category: 'AC System',
    model: 'Hyundai i20',
    from: 2020,
    to: 2026,
    fuel: 'Petrol',
    price: 550,
    brand: 'Sample Brand A',
    icon: 'snow'
  },
  {
    id: 'DEMO-008',
    name: 'Wiper Blade',
    category: 'Exterior Accessories',
    model: 'Hyundai i20',
    from: 2020,
    to: 2026,
    fuel: 'Petrol',
    price: 850,
    brand: 'Sample Brand B',
    icon: 'car'
  },
  {
    id: 'DEMO-009',
    name: 'Air Filter',
    category: 'Engine Parts',
    model: 'Maruti Swift',
    from: 2018,
    to: 2023,
    fuel: 'Petrol',
    price: 500,
    brand: 'Sample Brand A',
    icon: 'settings'
  },
  {
    id: 'DEMO-010',
    name: 'Oil Filter',
    category: 'Engine Parts',
    model: 'Maruti Swift',
    from: 2018,
    to: 2023,
    fuel: 'Petrol',
    price: 350,
    brand: 'Sample Brand B',
    icon: 'tool'
  },
  {
    id: 'DEMO-011',
    name: 'Cabin Filter',
    category: 'AC System',
    model: 'Tata Nexon',
    from: 2020,
    to: 2026,
    fuel: 'Petrol',
    price: 700,
    brand: 'Sample Brand C',
    icon: 'snow'
  },
  {
    id: 'DEMO-012',
    name: 'Air Filter',
    category: 'Engine Parts',
    model: 'Tata Nexon',
    from: 2020,
    to: 2026,
    fuel: 'Diesel',
    price: 950,
    brand: 'Sample Brand A',
    icon: 'settings'
  }
]

const categories = [
  'Engine Parts',
  'Electrical Parts',
  'Brake System',
  'Suspension System',
  'AC System',
  'Exterior Accessories'
]

const normalize = (value) =>
  String(value || '').trim().toLowerCase()

const money = (value) =>
  '₹' + Number(value).toLocaleString('en-IN')

function PartsCompatibility({ vehicles = [], accountName }) {
  const storageKey = moduleStorageKey('autocare_parts', accountName)

  const [vehicleNumber, setVehicleNumber] = useState('')
  const [category, setCategory] = useState('')
  const [partName, setPartName] = useState('')
  const [search, setSearch] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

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
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(history)
      )
    } catch {
      setError('Unable to save history in browser storage.')
    }
  }, [history, storageKey])

  const selectedVehicle = vehicles.find(
    (vehicle) => vehicle.number === vehicleNumber
  )

  const availableParts = [
    ...new Set(
      partsCatalogue
        .filter((part) =>
          !category || part.category === category
        )
        .map((part) => part.name)
    )
  ]

  const filteredCatalogue = partsCatalogue.filter(
    (part) =>
      (
        !category ||
        part.category === category
      ) &&
      normalize(
        `${part.name} ${part.model} ${part.category} ${part.id}`
      ).includes(normalize(search))
  )

  const matchesVehicle = (part, vehicle) => {

    const year = Number(vehicle.year)

    return (
      normalize(part.model) === normalize(vehicle.name) &&
      Number.isFinite(year) &&
      year >= part.from &&
      year <= part.to &&
      normalize(part.fuel) === normalize(vehicle.fuel)
    )
  }

  const checkCompatibility = (e) => {

    e.preventDefault()

    if (!selectedVehicle || !category || !partName) {
      setError('Please select vehicle, category and spare part.')
      return
    }

    const matchingParts = partsCatalogue.filter(
      (part) =>
        part.category === category &&
        part.name === partName &&
        matchesVehicle(part, selectedVehicle)
    )

    const alternatives = partsCatalogue.filter(
      (part) =>
        part.category === category &&
        part.name !== partName &&
        matchesVehicle(part, selectedVehicle)
    )

    const report = {
      id: crypto.randomUUID(),
      reference: 'PM-' + crypto.randomUUID().slice(0, 8),
      vehicleName: selectedVehicle.name,
      vehicleNumber: selectedVehicle.number,
      year: selectedVehicle.year,
      fuel: selectedVehicle.fuel,
      category,
      partName,
      matched: matchingParts.length > 0,
      parts: matchingParts,
      alternatives,
      date: new Date().toLocaleString('en-IN')
    }

    setResult(report)
    setHistory((previous) => [report, ...previous])
    setError('')
  }

  const resetForm = () => {
    setVehicleNumber('')
    setCategory('')
    setPartName('')
    setSearch('')
    setResult(null)
    setError('')
  }

  const deleteHistory = (id) => {

    if (window.confirm('Delete this compatibility report?')) {

      setHistory((previous) =>
        previous.filter((item) => item.id !== id)
      )

      if (result?.id === id) {
        setResult(null)
      }
    }
  }

  const stats = [
    {
      title: 'Registered Vehicles',
      value: vehicles.length,
      icon: 'car',
      color: 'blue'
    },
    {
      title: 'Sample Spare Parts',
      value: partsCatalogue.length,
      icon: 'settings',
      color: 'purple'
    },
    {
      title: 'Compatibility Checks',
      value: history.length,
      icon: 'clipboard',
      color: 'green'
    },
    {
      title: 'Part Categories',
      value: categories.length,
      icon: 'box',
      color: 'orange'
    }
  ]

  return (
    <div className="pm-page">

      <header className="pm-header">

        <div>
          <h1 className="icon-heading"><Icon name="box" /> AI Spare Parts Compatibility</h1>
          <p>Find catalogue matches for your vehicle</p>
        </div>

        <button
          className="pm-primary"
          onClick={resetForm}
        >
          <Icon name="plus" /> New Check
        </button>

      </header>

      <div className="pm-notice">
        Prototype Mode: This module uses fictional sample
        catalogue records. Results do not confirm actual
        spare part compatibility, availability or price.
      </div>

      <section className="pm-stats">

        {stats.map((item) => (

          <div
            className="pm-stat-card"
            key={item.title}
          >

            <div className={`pm-icon ${item.color}`}>
              <Icon name={item.icon} />
            </div>

            <p>{item.title}</p>
            <h2>{item.value}</h2>

          </div>

        ))}

      </section>

      <div className="module-layout">
        <div className="module-workspace">
          <section className="pm-panel">

            <h2>Spare Parts Compatibility Checker</h2>

            <p className="pm-muted">
              Select your vehicle and required spare part
            </p>

            <form onSubmit={checkCompatibility}>

              <div className="pm-form-grid">

                <div className="pm-full">

                  <label>Select Vehicle</label>

                  <select
                    value={vehicleNumber}
                    onChange={(e) => {
                      setVehicleNumber(e.target.value)
                      setResult(null)
                    }}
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
                    value={selectedVehicle?.year || ''}
                    placeholder="Vehicle year"
                    readOnly
                  />

                </div>

                <div>

                  <label>Fuel Type</label>

                  <input
                    value={selectedVehicle?.fuel || ''}
                    placeholder="Fuel type"
                    readOnly
                  />

                </div>

                <div>

                  <label>Spare Parts Category</label>

                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value)
                      setPartName('')
                      setResult(null)
                    }}
                    required
                  >

                    <option value="">
                      -- Select Category --
                    </option>

                    {categories.map((item) => (
                      <option key={item}>{item}</option>
                    ))}

                  </select>

                </div>

                <div>

                  <label>Select Spare Part</label>

                  <select
                    value={partName}
                    onChange={(e) => {
                      setPartName(e.target.value)
                      setResult(null)
                    }}
                    disabled={!category}
                    required
                  >

                    <option value="">
                      -- Select Spare Part --
                    </option>

                    {availableParts.map((part) => (
                      <option key={part}>{part}</option>
                    ))}

                  </select>

                </div>

              </div>

              {error && (
                <div className="pm-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="pm-primary pm-check"
                disabled={vehicles.length === 0}
              >
                <Icon name="search" /> Check Compatibility
              </button>

              {vehicles.length === 0 && (
                <p className="pm-muted">
                  Register a vehicle in My Vehicles first.
                </p>
              )}

            </form>

          </section>

          {result && (

            <section className="pm-panel">

              <div className="pm-result-header">

                <div>
                  <h2>Compatibility Result</h2>
                  <p>{result.reference}</p>
                </div>

                <span
                  className={
                    `pm-status ${result.matched ? 'match' : 'unknown'}`
                  }
                >
                  {result.matched
                    ? 'Sample Match'
                    : 'No Catalogue Match'}
                </span>

              </div>

              <div
                className={
                  `pm-result-banner ${
                    result.matched ? 'match' : 'unknown'
                  }`
                }
              >

                <span>
                  <Icon name={result.matched ? 'clipboard' : 'search'} />
                </span>

                <div>

                  <h2>
                    {result.matched
                      ? 'Sample Catalogue Match Found'
                      : 'No Matching Record Found'}
                  </h2>

                  <p>
                    {result.matched
                      ? 'Vehicle model, year and fuel match a sample record.'
                      : 'The sample catalogue does not contain a matching record. Actual compatibility is unknown.'}
                  </p>

                </div>

              </div>

              <div className="pm-details">

                <div>
                  <span>Vehicle Model</span>
                  <strong>{result.vehicleName}</strong>
                </div>

                <div>
                  <span>Registration Number</span>
                  <strong>{result.vehicleNumber}</strong>
                </div>

                <div>
                  <span>Manufacturing Year</span>
                  <strong>{result.year}</strong>
                </div>

                <div>
                  <span>Fuel Type</span>
                  <strong>{result.fuel}</strong>
                </div>

                <div>
                  <span>Selected Part</span>
                  <strong>{result.partName}</strong>
                </div>

                <div>
                  <span>Category</span>
                  <strong>{result.category}</strong>
                </div>

              </div>

              {result.parts.length > 0 && (

                <>

                  <h3>Matching Sample Parts</h3>

                  <div className="pm-catalogue">

                    {result.parts.map((part) => (

                      <div className="pm-part-card" key={part.id}>

                        <div className="pm-part-icon">
                          <Icon name={part.icon} />
                        </div>

                        <span className="pm-part-category">
                          {part.category}
                        </span>

                        <h3>{part.name}</h3>

                        <p>{part.brand}</p>
                        <p>Sample ID: {part.id}</p>

                        <h2 className="pm-price">
                          {money(part.price)}
                        </h2>

                        <small>Illustrative price only</small>

                      </div>

                    ))}

                  </div>

                </>

              )}

              {result.alternatives.length > 0 && (

                <div className="pm-alternatives">

                  <h3>Other Related Catalogue Parts</h3>

                  <p className="pm-muted">
                    Related items are not substitutes for
                    the selected spare part.
                  </p>

                  {result.alternatives.map((part) => (

                    <div
                      className="pm-alternative-row"
                      key={part.id}
                    >

                      <span><Icon name={part.icon} /> {part.name}</span>

                      <strong>{money(part.price)}</strong>

                    </div>

                  ))}

                </div>

              )}

              <div className="pm-notice">
                Before purchasing or installing any part,
                verify the VIN, engine variant, OEM part
                number and manufacturer catalogue with a
                qualified service professional.
              </div>

            </section>

          )}

          <section className="pm-panel">

            <div className="pm-catalogue-header">

              <div>
                <h2>Spare Parts Catalogue</h2>
                <p className="pm-muted">
                  Browse demonstration spare parts
                </p>
              </div>

              <input
                className="pm-search"
                placeholder="Search spare parts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

            </div>

            <div className="pm-catalogue">

              {filteredCatalogue.map((part) => (

                <div className="pm-part-card" key={part.id}>

                  <div className="pm-part-icon">
                    <Icon name={part.icon} />
                  </div>

                  <span className="pm-part-category">
                    {part.category}
                  </span>

                  <h3>{part.name}</h3>

                  <p>{part.brand}</p>

                  <div className="pm-part-detail">
                    <span>Vehicle</span>
                    <strong>{part.model}</strong>
                  </div>

                  <div className="pm-part-detail">
                    <span>Year</span>
                    <strong>{part.from} - {part.to}</strong>
                  </div>

                  <div className="pm-part-detail">
                    <span>Fuel</span>
                    <strong>{part.fuel}</strong>
                  </div>

                  <div className="pm-part-detail">
                    <span>Sample ID</span>
                    <strong>{part.id}</strong>
                  </div>

                  <h2 className="pm-price">
                    {money(part.price)}
                  </h2>

                  <button
                    className="pm-select-part"
                    onClick={() => {
                      setCategory(part.category)
                      setPartName(part.name)
                      setResult(null)
                      window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                      })
                    }}
                  >
                    Select Part
                  </button>

                </div>

              ))}

            </div>

            {filteredCatalogue.length === 0 && (
              <div className="pm-empty">
                <h3>No Parts Found</h3>
                <p>Try another search or category.</p>
              </div>
            )}

          </section>

        </div>
        <div className="module-records">
          <img className="module-photo" src={workshopPhoto} alt="" />
          <section className="pm-panel">

          <h2>Compatibility Check History</h2>

          <p className="pm-muted">
            View and manage previous compatibility checks
          </p>

          {history.length === 0 ? (

            <div className="pm-empty">

              <span><Icon name="clipboard" /></span>

              <h3>No Compatibility Checks</h3>

              <p>Start your first spare parts search.</p>

            </div>

          ) : (

            <div className="pm-table-wrap">

              <table className="pm-table">

                <thead>

                  <tr>
                    <th>Reference</th>
                    <th>Vehicle</th>
                    <th>Spare Part</th>
                    <th>Category</th>
                    <th>Result</th>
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

                      <td>{item.partName}</td>

                      <td>{item.category}</td>

                      <td>

                        <span
                          className={
                            `pm-status ${
                              item.matched ? 'match' : 'unknown'
                            }`
                          }
                        >
                          {item.matched
                            ? 'Sample Match'
                            : 'No Match'}
                        </span>

                      </td>

                      <td>{item.date}</td>

                      <td>

                        <div className="pm-actions">

                          <button
                            className="pm-view"
                            onClick={() => setResult(item)}
                          >
                            View
                          </button>

                          <button
                            className="pm-delete"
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

export default PartsCompatibility
