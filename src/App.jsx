import Icon from './Icon'
import { useState, useEffect } from 'react'
import './App.css'
import vehiclePhoto from './assets/vehicle.png'
import Maintenance from './Maintenance'
import VehicleHealth from './VehicleHealth'
import FuelAnalytics from './FuelAnalytics'
import DrivingAnalysis from './DrivingAnalysis'
import ServiceBooking from './ServiceBooking'
import SymptomAnalyzer from './SymptomAnalyzer'
import DamageDetection from './DamageDetection'
import CostPrediction from './CostPrediction'
import PartsCompatibility from './PartsCompatibility'
import SmartParking from './SmartParking'
import UsedCarPrediction from './UsedCarPrediction'
import EVBattery from './EVBattery'
import VehicleSecurity from './VehicleSecurity'
import LiveRoadCamera from './LiveRoadCamera'
import DashboardReport from './DashboardReport'
import ModuleWorkspace from './ModuleWorkspace'
import { additionalModules } from './moduleDefinitions'
const pageIcons = {
  dashboard: 'overview',
  vehicles: 'car',
  maintenance: 'tool',
  health: 'activity',
  fuel: 'fuel',
  driving: 'wheel',
  booking: 'calendar',
  symptom: 'search',
  damage: 'camera',
  cost: 'wallet',
  parts: 'box',
  parking: 'parking',
  resale: 'trend',
  evbattery: 'battery',
  security: 'shield',
  road: 'road',
  plates: 'plate',
  rental: 'key',
  emergency: 'bell',
  twin: 'cube',
  invoice: 'clipboard',
}

function App({ account, onSignOut }) {

  const [activePage, setActivePage] = useState('dashboard')
  const [navigationOpen, setNavigationOpen] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [vehicleBusy, setVehicleBusy] = useState(false)

  const [vehicles, setVehicles] = useState(() => {
    if (account) return account.vehicles
    try {
      const saved = localStorage.getItem('vehicles')

      return saved ? JSON.parse(saved) : [
        {
          name: 'Hyundai i20',
          year: '2022',
          fuel: 'Petrol',
          number: 'TN 45 AB 1234',
          mileage: '24500',
          health: 92,
        },
      ]
    } catch {
      return []
    }
  })

  const [form, setForm] = useState({
    name: '',
    year: '',
    fuel: 'Petrol',
    number: '',
    mileage: '',
  })

  useEffect(() => {
    if (account) return
    localStorage.setItem(
      'vehicles',
      JSON.stringify(vehicles)
    )
  }, [account, vehicles])

  const changePage = (page) => {
    setActivePage(page)
    setNavigationOpen(false)
    setSearch('')
    window.scrollTo(0, 0)
  }

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const addVehicle = async (e) => {
    e.preventDefault()

    const normalize = (value) =>
      value.replace(/\s/g, '').toUpperCase()

    const duplicate = vehicles.some(
      (vehicle) =>
        normalize(vehicle.number) === normalize(form.number)
    )

    if (duplicate) {
      alert('Vehicle already registered!')
      return
    }

    if (!form.name.trim() || !form.number.trim()) {
      alert('Please enter valid vehicle details.')
      return
    }

    const newVehicle = {
      ...form,
      name: form.name.trim(),
      number: form.number.trim().toUpperCase(),
      health: null,
    }

    setVehicleBusy(true)
    try {
      const saved = account
        ? await account.api.call('vehicles', { method: 'POST', body: newVehicle })
        : newVehicle
      setVehicles(current => [...current, saved])
    } catch (error) {
      alert(error.message)
      return
    } finally {
      setVehicleBusy(false)
    }

    setForm({
      name: '',
      year: '',
      fuel: 'Petrol',
      number: '',
      mileage: '',
    })

    setShowForm(false)
  }

  const deleteVehicle = async (vehicle) => {
    if (
      window.confirm(
        account ? 'Delete this vehicle and its maintenance records?' : 'Are you sure you want to delete this vehicle?'
      )
    ) {
      setVehicleBusy(true)
      try {
        if (account) await account.api.call(`vehicles/${vehicle.id}`, { method: 'DELETE' })
        setVehicles(current => current.filter((item, index) =>
          account ? item.id !== vehicle.id : index !== vehicle.index
        ))
      } catch (error) {
        alert(error.message)
      } finally {
        setVehicleBusy(false)
      }
    }
  }

  const filteredVehicles = vehicles
    .map((vehicle, index) => ({
      ...vehicle,
      index,
    }))
    .filter((vehicle) =>
      `${vehicle.name} ${vehicle.number}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )

  const scoredVehicles = vehicles.filter(
    (vehicle) => typeof vehicle.health === 'number'
  )

  const averageHealth = scoredVehicles.length
    ? Math.round(
        scoredVehicles.reduce(
          (total, vehicle) => total + vehicle.health,
          0
        ) / scoredVehicles.length
      ) + '%'
    : 'N/A'

  const mainMenu = [
    ['dashboard', 'Overview'],
    ['vehicles', 'My Vehicles'],
    ['maintenance', 'Maintenance'],
    ['health', 'AI Vehicle Health'],
    ['fuel', 'Fuel Analytics'],
    ['driving', 'Driving Analysis'],
    ['booking', 'Service Booking'],
  ]

const aiMenu = [
  ['symptom', 'Symptom Analyzer'],
  ['damage', 'Damage Detection'],
  ['cost', 'Cost Prediction'],
  ['parts', 'Parts Compatibility'],
  ['parking', 'Smart Parking'],
  ['resale', 'Used Car Prediction'],
  ['evbattery', 'EV Battery Health'],
  ['security', 'Vehicle Security'],
  ['road', 'Road Damage Detection'],
  ...additionalModules,
]

const pageNames = {
  driving: 'Driving Analysis',
  booking: 'Service Booking',
  symptom: 'Symptom Analyzer',
  damage: 'Damage Detection',
  cost: 'Cost Prediction',
  parts: 'Parts Compatibility',
  parking: 'Smart Parking',
  resale: 'Used Car Prediction',
  evbattery: 'EV Battery Health',
  security: 'Vehicle Security',
  settings: 'Settings',
  help: 'Help & Support',
  road: 'Road Damage Detection',
}
  const renderVehicles = () => (
    <section className="panel">

      <div className="panel-header">

        <div>
          <h2>My Vehicles</h2>

          <p>
            Manage and monitor your registered vehicles
          </p>
        </div>

        <button
          className="ac-primary"
          onClick={() => setShowForm(true)}
        >
          <Icon name="plus" /> Add Vehicle
        </button>

      </div>

      <input
        className="ac-search"
        aria-label="Search vehicles"
        type="search"
        placeholder="Search by name or registration"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="vehicle-grid">

        {filteredVehicles.length === 0 ? (

          <div className="ac-empty">

            <h3>{search ? 'No matching vehicles' : 'Your garage is empty'}</h3>

            <p>
              {search ? 'Try a different name or registration number.' : 'Add your first vehicle to start tracking service and expenses.'}
            </p>

          </div>

        ) : (

          filteredVehicles.map((vehicle) => (

            <div
              className="vehicle-card"
              key={vehicle.id ?? vehicle.index}
            >

              <div className="ac-vehicle-top">

                <span className="ac-car-icon">
                  <Icon name="car" />
                </span>

                <span className="ac-active">
                  <Icon name="dot" /> Active
                </span>

              </div>

              <h3>{vehicle.name}</h3>

              <p>
                {vehicle.year} Model • {vehicle.fuel}
              </p>

              <div className="ac-detail">

                <span>Registration Number</span>

                <strong>
                  {vehicle.number}
                </strong>

              </div>

              <div className="ac-detail">

                <span>Current Mileage</span>

                <strong>
                  {Number(vehicle.mileage).toLocaleString('en-IN')} km
                </strong>

              </div>

              <div className="ac-detail">

                <span>{account ? 'Vehicle Health' : 'Vehicle Health (Demo)'}</span>

                <strong>
                  {vehicle.health == null
                    ? 'Not assessed'
                    : `${vehicle.health}%`}
                </strong>

              </div>

              {vehicle.health != null && (

                <div className="ac-progress">

                  <div
                    style={{
                      width: `${vehicle.health}%`,
                    }}
                  />

                </div>

              )}

              <div className="ac-actions">

                <button
                  className="ac-primary"
                  onClick={() =>
                    setSelectedVehicle(vehicle)
                  }
                >
                  View Details
                </button>

                <button
                  className="ac-delete"
                  disabled={vehicleBusy}
                  onClick={() => deleteVehicle(vehicle)}
                >
                  <Icon name="trash" /> Delete
                </button>

              </div>

            </div>

          ))

        )}

      </div>

    </section>
  )

  return (

    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="sidebar-heading">
          <div className="workspace-brand"><span className="brand-mark"><Icon name="car" /></span>AutoCare360</div>
          <button className="navigation-toggle" aria-expanded={navigationOpen} aria-controls="workspace-navigation"
            onClick={() => setNavigationOpen(open => !open)}>
            <Icon name={navigationOpen ? 'close' : 'menu'} />
            {navigationOpen ? 'Close menu' : 'Menu'}
          </button>
        </div>

        <div id="workspace-navigation" className={navigationOpen ? 'navigation-open' : ''}>

        <p className="menu-title">
          GARAGE
        </p>

        <nav>

          {mainMenu.map(([page, label]) => (

            <a
              key={page}
              href={`#${page}`}
              aria-current={activePage === page ? 'page' : undefined}
              className={
                activePage === page ? 'active' : ''
              }
              onClick={(e) => {
                e.preventDefault()
                changePage(page)
              }}
            >
              <Icon name={pageIcons[page]} /> {label}
            </a>

          ))}

        </nav>

        <p className="menu-title">
          VEHICLE TOOLS
        </p>

        <nav>

          {aiMenu.map(([page, label]) => (

            <a
              key={page}
              href={`#${page}`}
              aria-current={activePage === page ? 'page' : undefined}
              className={
                activePage === page ? 'active' : ''
              }
              onClick={(e) => {
                e.preventDefault()
                changePage(page)
              }}
            >
              <Icon name={pageIcons[page]} /> {label}
            </a>

          ))}

        </nav>

        <div className="sidebar-bottom">
          <p className="menu-title">SUPPORT</p>

          <nav>

            <a
              href="#settings"
              className={
                activePage === 'settings' ? 'active' : ''
              }
              onClick={(e) => {
                e.preventDefault()
                changePage('settings')
              }}
            >

              <Icon name="settings" /> Settings
            </a>

            <a
              href="#help"
              className={
                activePage === 'help' ? 'active' : ''
              }
              onClick={(e) => {
                e.preventDefault()
                changePage('help')
              }}
            >

              <Icon name="help" /> Help & Support
            </a>

          </nav>

        </div>

        {account && <button className="ac-primary" onClick={onSignOut}><Icon name="exit" /> Sign out</button>}
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {activePage === 'dashboard' && (
          <div className="garage-overview">
            <header className="topbar overview-heading">
              <div>
                <h1 className="icon-heading"><Icon name="overview" /> Garage overview</h1>
                <p>See your vehicles and jump to the tools you use most.</p>
              </div>
              <div className="profile">
                <span className="avatar" aria-hidden="true">{account ? account.username[0].toUpperCase() : 'D'}</span>
                <div><strong>{account?.username ?? 'Demo garage'}</strong><small>{account ? 'Vehicle owner' : 'Sample data'}</small></div>
              </div>
            </header>

            <section className="welcome-card overview-hero">
              <div>
                <h2>Your garage, in one place</h2>
                <p>Add a vehicle or keep its service history up to date.</p>
                <div className="hero-actions">
                  <button onClick={() => setShowForm(true)}><Icon name="plus" /> Add vehicle</button>
                  <button className="hero-secondary" onClick={() => changePage('maintenance')}>View maintenance</button>
                </div>
              </div>
              <img className="dashboard-photo" src={vehiclePhoto} alt="" />
            </section>

            <section className="overview-grid" aria-label="Garage shortcuts">
              <div className="panel overview-card">
                <h2>Vehicles</h2>
                <strong className="overview-number">{vehicles.length}</strong>
                <p>{vehicles.length === 1 ? 'Registered vehicle' : 'Registered vehicles'}</p>
                <button className="overview-link" onClick={() => changePage('vehicles')}>Open garage <span aria-hidden="true"><Icon name="arrow" /></span></button>
              </div>
              <div className="panel overview-card">
                <h2>Maintenance</h2>
                <strong>Service history</strong>
                <p>Review service records and upcoming work.</p>
                <button className="overview-link" onClick={() => changePage('maintenance')}>Open maintenance <span aria-hidden="true"><Icon name="arrow" /></span></button>
              </div>
              {account ? <DashboardReport api={account.api} /> : (
                <div className="panel overview-card">
                  <h2>Vehicle health</h2>
                  <strong>{averageHealth}</strong>
                  <p>Average demo health score</p>
                  <button className="overview-link" onClick={() => changePage('health')}>Open health monitor <span aria-hidden="true"><Icon name="arrow" /></span></button>
                </div>
              )}
            </section>

            {renderVehicles()}
          </div>
        )}

        {activePage === 'vehicles' && (

          <>

            <header className="topbar">

              <div>

                <h1 className="icon-heading">
                  <Icon name="car" /> My Vehicles
                </h1>

                <p>
                  Manage your garage and keep vehicle records up to date.
                </p>

              </div>

            </header>

            <div className="garage-layout">
              {renderVehicles()}
              <img className="garage-photo" src={vehiclePhoto} alt="" />
            </div>

          </>

        )}

        {/* MAINTENANCE PAGE */}

        {activePage === 'maintenance' && (

          <Maintenance vehicles={vehicles} api={account?.api} />

        )}

        {/* VEHICLE HEALTH PAGE */}

        {activePage === 'health' && (

          <VehicleHealth vehicles={vehicles} />

        )}

        {/* FUEL ANALYTICS PAGE */}

        {activePage === 'fuel' && (

          <FuelAnalytics vehicles={vehicles} accountName={account?.username} />

        )}
{/* DRIVING ANALYSIS PAGE */}

{activePage === 'driving' && (
  <DrivingAnalysis vehicles={vehicles} accountName={account?.username} />
)}
{/* AI SYMPTOM ANALYZER PAGE */}

{activePage === 'symptom' && (
  <SymptomAnalyzer vehicles={vehicles} accountName={account?.username} />
)}
        {/* FUTURE MODULES */}
{/* SERVICE BOOKING PAGE */}

{activePage === 'booking' && (
  <ServiceBooking vehicles={vehicles} accountName={account?.username} />
)}{/* AI DAMAGE DETECTION PAGE */}

{activePage === 'damage' && (
  <DamageDetection vehicles={vehicles} accountName={account?.username} />
)}
{/* COST PREDICTION PAGE */}

{activePage === 'cost' && (
  <CostPrediction vehicles={vehicles} accountName={account?.username} />
)}
{/* SPARE PARTS COMPATIBILITY PAGE */}

{activePage === 'parts' && (
  <PartsCompatibility vehicles={vehicles} accountName={account?.username} />
)}
{/* SMART PARKING PAGE */}

{activePage === 'parking' && (
  <SmartParking vehicles={vehicles} accountName={account?.username} />
)}
{/* USED CAR PRICE PREDICTION PAGE */}

{activePage === 'resale' && (
  <UsedCarPrediction vehicles={vehicles} accountName={account?.username} />
)}
{/* EV BATTERY HEALTH PAGE */}

{activePage === 'evbattery' && (
  <EVBattery vehicles={vehicles} accountName={account?.username} />
)}
{activePage === 'road' && (
  <LiveRoadCamera />
)}
{/* VEHICLE SECURITY PAGE */}

{activePage === 'security' && (
  <VehicleSecurity vehicles={vehicles} accountName={account?.username} />
)}
 {additionalModules.some(([page]) => page === activePage) && (
   <ModuleWorkspace key={activePage} module={activePage} vehicles={vehicles} api={account?.api} />
 )}
 {pageNames[activePage] &&
  ![
    'dashboard',
    'vehicles',
    'maintenance',
    'health',
    'fuel',
    'driving',
    'booking',
    'symptom',
    'damage',
    'cost',
    'parts',
    'parking',
    'resale',
    'evbattery',
    'security',
    'road',
    
  ].includes(activePage) && (
          <div className="panel ac-empty">

            <h1>
              {pageNames[activePage]}
            </h1>

            <div
              style={{
                fontSize: '60px',
                margin: '25px 0',
              }}
            >
              <Icon name="tool" />
            </div>

            <h2>
              Module Under Development
            </h2>

            <p>
              This feature will be available in the
              next development stages.
            </p>

            <button
              className="ac-primary"
              onClick={() =>
                changePage('dashboard')
              }
            >
              Back to Dashboard
            </button>

          </div>

        )}

        {/* FOOTER */}

        <footer>

          AutoCare360 AI © 2026 |
          Intelligent My Vehicles

        </footer>

      </main>

      {/* ADD VEHICLE FORM */}

      {showForm && (

        <div className="modal-overlay">

          <div className="vehicle-modal">

            <div className="modal-header">

              <h2>
                <Icon name="car" /> Add New Vehicle
              </h2>

              <button
                className="close-btn" aria-label="Close dialog"
                onClick={() => setShowForm(false)}
              >
                <Icon name="close" />
              </button>

            </div>

            <form onSubmit={addVehicle}>

              <label>
                Vehicle Name / Model
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Honda City"
                required
              />

              <label>
                Manufacturing Year
              </label>

              <input
                name="year"
                type="number"
                min="1900"
                max={new Date().getFullYear()}
                value={form.year}
                onChange={handleChange}
                placeholder="Example: 2024"
                required
              />

              <label>
                Fuel Type
              </label>

              <select
                name="fuel"
                value={form.fuel}
                onChange={handleChange}
              >

              <option>Petrol</option>
<option>Diesel</option>
<option>Electric</option>
<option>Hybrid</option>
<option>CNG</option>
              </select>

              <label>
                Registration Number
              </label>

              <input
                name="number"
                value={form.number}
                onChange={handleChange}
                placeholder="Example: TN 01 AB 1234"
                required
              />

              <label>
                Current Mileage (KM)
              </label>

              <input
                name="mileage"
                type="number"
                min="0"
                value={form.mileage}
                onChange={handleChange}
                placeholder="Example: 15000"
                required
              />

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn"
                  disabled={vehicleBusy}
                >
                  Save Vehicle
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* VEHICLE DETAILS MODAL */}

      {selectedVehicle && (

        <div className="modal-overlay">

          <div className="vehicle-modal">

            <div className="modal-header">

              <h2>
                Vehicle Details
              </h2>

              <button
                className="close-btn" aria-label="Close dialog"
                onClick={() =>
                  setSelectedVehicle(null)
                }
              >
                <Icon name="close" />
              </button>

            </div>

            <div className="ac-details-car">
              <Icon name="car" />
            </div>

            <h2>
              {selectedVehicle.name}
            </h2>

            <div className="ac-detail">

              <span>
                Manufacturing Year
              </span>

              <strong>
                {selectedVehicle.year}
              </strong>

            </div>

            <div className="ac-detail">

              <span>Fuel Type</span>

              <strong>
                {selectedVehicle.fuel}
              </strong>

            </div>

            <div className="ac-detail">

              <span>
                Registration Number
              </span>

              <strong>
                {selectedVehicle.number}
              </strong>

            </div>

            <div className="ac-detail">

              <span>
                Current Mileage
              </span>

              <strong>
                {selectedVehicle.mileage} km
              </strong>

            </div>

            <div className="ac-detail">

              <span>
                Vehicle Health (Demo)
              </span>

              <strong>
                {selectedVehicle.health == null
                  ? 'Not assessed'
                  : `${selectedVehicle.health}%`}
              </strong>

            </div>

            <div className="modal-actions">

              <button
                className="ac-primary"
                onClick={() => {
                  setSelectedVehicle(null)
                  changePage('maintenance')
                }}
              >
                Maintenance
              </button>

              <button
                className="cancel-btn"
                onClick={() =>
                  setSelectedVehicle(null)
                }
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  )
}

export default App
