import Icon from './Icon'

import { useState, useRef, useEffect } from 'react'

import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  Popup,
  useMap
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'
import './LiveRoadCamera.css'
import roadPhoto from './assets/road.png'


// MAP LOCATION UPDATE

function UpdateMap({ latitude, longitude }) {
  const map = useMap()

  useEffect(() => {
    map.panTo([latitude, longitude])
  }, [latitude, longitude, map])

  return null
}


// MAIN COMPONENT

function LiveRoadCamera() {

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const urlRef = useRef(null)
  const watchRef = useRef(null)

  const [mode, setMode] = useState('idle')
  const [error, setError] = useState('')
  const [gps, setGps] = useState(null)
  const [gpsStatus, setGpsStatus] = useState('Not connected')
  const [loading, setLoading] = useState(false)
  const [tracking, setTracking] = useState(false)
  const [locationTime, setLocationTime] = useState('')


  // STOP CAMERA

  const stopCamera = () => {

    streamRef.current?.getTracks().forEach(
      track => track.stop()
    )

    streamRef.current = null

    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.srcObject = null
      videoRef.current.removeAttribute('src')
      videoRef.current.load()
    }

    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
      urlRef.current = null
    }

    setMode('idle')
  }


  // START CAMERA

  const startCamera = async () => {

    stopCamera()
    setError('')
    setLoading(true)

    try {

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera API unavailable')
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' }
          },
          audio: false
        })

      if (!videoRef.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }

      streamRef.current = stream
      videoRef.current.srcObject = stream

      await videoRef.current.play()

      setMode('camera')

    } catch (err) {

      stopCamera()

      setError(
        'Camera error: ' + err.message
      )

    } finally {

      setLoading(false)

    }
  }


  // VIDEO UPLOAD

  const uploadVideo = (e) => {

    const file = e.target.files[0]

    if (!file) return

    if (!file.type.startsWith('video/')) {
      setError('Please select a valid video file.')
      return
    }

    stopCamera()
    setError('')

    const url = URL.createObjectURL(file)

    urlRef.current = url

    videoRef.current.src = url

    setMode('video')

    videoRef.current.play().catch(() => {
      setError('Press play or select a supported video.')
    })

    e.target.value = ''
  }


  // STOP GPS TRACKING

  const stopTracking = () => {

    if (watchRef.current !== null) {

      navigator.geolocation.clearWatch(
        watchRef.current
      )

      watchRef.current = null
    }

    setTracking(false)
    setGpsStatus('Tracking stopped')
  }


  // START LIVE GPS TRACKING

  const getLocation = () => {

    if (!navigator.geolocation) {

      setGpsStatus('GPS unavailable')

      return
    }

    if (watchRef.current !== null) return

    setError('')
    setGpsStatus('Requesting location...')
    setTracking(true)

    watchRef.current =
      navigator.geolocation.watchPosition(

        position => {

          setGps({

            latitude: position.coords.latitude,

            longitude: position.coords.longitude,

            accuracy: position.coords.accuracy

          })

          setLocationTime(
            new Date(position.timestamp)
              .toLocaleString('en-IN')
          )

          setGpsStatus('Connected')

        },

        err => {

          stopTracking()

          if (err.code === 1) {

            setGpsStatus('Location permission denied')

          } else if (err.code === 2) {

            setGpsStatus('Location unavailable')

          } else {

            setGpsStatus('Location request timed out')

          }

        },

        {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 5000
        }

      )
  }


  // CLEAR GPS LOCATION

  const clearLocation = () => {

    stopTracking()

    setGps(null)
    setLocationTime('')
    setGpsStatus('Not connected')
  }


  // CLEANUP

  useEffect(() => {

    return () => {

      streamRef.current?.getTracks().forEach(
        track => track.stop()
      )

      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current)
      }

      if (watchRef.current !== null) {

        navigator.geolocation.clearWatch(
          watchRef.current
        )

        watchRef.current = null
      }

    }

  }, [])


  return (

    <section className="lrc-page">


      {/* HEADER */}

      <div className="lrc-header">

        <div>

          <span>ROADEYE AI PRO</span>

          <h1 className="icon-heading"><Icon name="road" /> Live Road Monitoring</h1>

          <p>
            Camera, video and smart GPS monitoring
          </p>

        </div>

        <div className={
          mode !== 'idle'
            ? 'lrc-online'
            : 'lrc-offline'
        }>

          <Icon name="dot" /> {mode === 'camera' ? 'CAMERA ACTIVE' : mode === 'video' ? 'VIDEO MODE' : 'STANDBY'}

        </div>

      </div>


      {/* CAMERA SCREEN */}

      <div className="lrc-screen">

        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          controls={mode === 'video'}
          onError={() =>
            setError('Unable to play this video format.')
          }
        />

        {mode === 'idle' && (

          <div className="lrc-placeholder">
            <img className="road-photo" src={roadPhoto} alt="" />

            <span><Icon name="video" /></span>

            <h2>Camera is Offline</h2>

            <p>
              Start camera or upload a sample road video
            </p>

          </div>

        )}

        {mode !== 'idle' && (

          <div className="lrc-indicator">

            {mode === 'camera' ? 'LIVE' : 'VIDEO'}

          </div>

        )}

      </div>


      {/* CAMERA CONTROLS */}

      <div className="lrc-controls">

        <button
          className="lrc-start"
          onClick={startCamera}
          disabled={loading || mode === 'camera'}
        >

          {loading
            ? 'Connecting...'
            : <><Icon name="play" /> Start Camera</>}

        </button>


        <button
          className="lrc-stop"
          onClick={stopCamera}
          disabled={loading || mode === 'idle'}
        >

          <Icon name="stop" /> Stop Camera / Video

        </button>


        <label className="lrc-upload">

          <Icon name="folder" /> Upload Video

          <input
            type="file"
            accept="video/*"
            onChange={uploadVideo}
            disabled={loading}
          />

        </label>


        <button
          className="lrc-gps"
          onClick={tracking ? stopTracking : getLocation}
        >

          {tracking
            ? <><Icon name="stop" /> Stop GPS Tracking</>
            : <><Icon name="pin" /> Start GPS Tracking</>}

        </button>

      </div>


      {/* ERROR MESSAGE */}

      {error && (

        <div className="lrc-error" role="alert">

          {error}

        </div>

      )}


      {/* STATISTICS */}

      <div className="lrc-stats">

        <div className="lrc-card">

          <span><Icon name="video" /></span>

          <p>Camera Status</p>

          <h3>

            {mode === 'camera'
              ? 'Active'
              : mode === 'video'
              ? 'Video Mode'
              : 'Offline'}

          </h3>

        </div>


        <div className="lrc-card">

          <span><Icon name="chip" /></span>

          <p>AI Detection Engine</p>

          <h3>Not Connected</h3>

        </div>


        <div className="lrc-card">

          <span><Icon name="pin" /></span>

          <p>GPS Status</p>

          <h3>{gpsStatus}</h3>

        </div>


        <div className="lrc-card">

          <span><Icon name="road" /></span>

          <p>Detected Road Damage</p>

          <h3>Not analyzed</h3>

        </div>

      </div>


      {/* ADVANCED GPS DASHBOARD */}

      <div className="gps-dashboard">

        <div className="gps-heading">

          <div>

            <h2><Icon name="pin" /> Smart GPS Intelligence</h2>

            <p>
              Real-time device location monitoring
            </p>

          </div>

          <span className={
            tracking
              ? 'gps-status gps-active'
              : 'gps-status'
          }>

            {tracking
              ? gpsStatus === 'Connected'
                ? <><Icon name="dot" /> TRACKING ACTIVE</>
                : <><Icon name="dot" /> CONNECTING</>
              : <><Icon name="dot" /> STANDBY</>}

          </span>

        </div>


        {/* INTERACTIVE MAP */}

        <div className="gps-map-container">

          {gps ? (

            <MapContainer

              center={[
                gps.latitude,
                gps.longitude
              ]}

              zoom={16}

              scrollWheelZoom={true}

              className="gps-map"

            >

              <TileLayer

                attribution="&copy; OpenStreetMap contributors"

                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"

              />


              <UpdateMap

                latitude={gps.latitude}

                longitude={gps.longitude}

              />


              {/* GPS ACCURACY CIRCLE */}

              <Circle

                center={[
                  gps.latitude,
                  gps.longitude
                ]}

                radius={gps.accuracy}

                pathOptions={{

                  color: '#2563eb',

                  fillColor: '#60a5fa',

                  fillOpacity: 0.2

                }}

              />


              {/* CURRENT LOCATION MARKER */}

              <CircleMarker

                center={[
                  gps.latitude,
                  gps.longitude
                ]}

                radius={10}

                pathOptions={{

                  color: '#ffffff',

                  weight: 3,

                  fillColor: '#2563eb',

                  fillOpacity: 1

                }}

              >

                <Popup>

                  <strong>Current Device Location</strong>

                  <br />

                  Latitude: {gps.latitude.toFixed(6)}

                  <br />

                  Longitude: {gps.longitude.toFixed(6)}

                  <br />

                  Accuracy: {Math.round(gps.accuracy)} m

                </Popup>

              </CircleMarker>

            </MapContainer>

          ) : (

            <div className="gps-placeholder">

              <span><Icon name="globe" /></span>

              <h2>GPS Not Connected</h2>

              <p>
                Start GPS tracking to display your location
              </p>

            </div>

          )}

        </div>


        {/* GPS STATISTICS */}

        <div className="gps-grid">


          <div className="gps-card">

            <span><Icon name="signal" /></span>

            <p>GPS Status</p>

            <h3>{gpsStatus}</h3>

          </div>


          <div className="gps-card">

            <span><Icon name="target" /></span>

            <p>Location Accuracy</p>

            <h3>

              {gps
                ? `± ${Math.round(gps.accuracy)} m`
                : '--'}

            </h3>

          </div>


          <div className="gps-card">

            <span><Icon name="pin" /></span>

            <p>Latitude</p>

            <h3>

              {gps
                ? gps.latitude.toFixed(6)
                : '--'}

            </h3>

          </div>


          <div className="gps-card">

            <span><Icon name="globe" /></span>

            <p>Longitude</p>

            <h3>

              {gps
                ? gps.longitude.toFixed(6)
                : '--'}

            </h3>

          </div>

        </div>


        {/* LOCATION INFORMATION */}

        <div className="gps-information">

          <h3><Icon name="clipboard" /> Location Information</h3>

          <p>

            <strong>Last Updated:</strong>

            {' '}{locationTime || 'Not available'}

          </p>

          <p>

            <strong>Location Source:</strong>

            {' '}Browser Geolocation

          </p>

          <p>

            <strong>Tracking Status:</strong>

            {' '}{tracking ? 'Active' : 'Inactive'}

          </p>

          <p>

            <strong>Map Provider:</strong>

            {' '}OpenStreetMap

          </p>

          <p>
            Location data is not saved automatically.
          </p>

        </div>


        {/* GPS ACTION BUTTONS */}

        <div className="gps-actions">

          <button

            className="gps-start"

            onClick={getLocation}

            disabled={tracking}

          >

            <Icon name="pin" /> Start Tracking

          </button>


          <button

            className="gps-stop"

            onClick={stopTracking}

            disabled={!tracking}

          >

            <Icon name="stop" /> Stop Tracking

          </button>


          <button

            className="gps-clear"

            onClick={clearLocation}

          >

            Clear Location

          </button>


          {gps && (

            <a

              className="gps-map-link"

              href={`https://www.openstreetmap.org/?mlat=${gps.latitude}&mlon=${gps.longitude}#map=16/${gps.latitude}/${gps.longitude}`}

              target="_blank"

              rel="noopener noreferrer"

            >

              <Icon name="globe" /> Open Full Map

            </a>

          )}

        </div>


        <p className="gps-note">

          Location access requires your permission.
          Map tiles are loaded from OpenStreetMap.
          Current device location does not represent
          road damage locations in prerecorded videos.

        </p>

      </div>


      {/* SYSTEM NOTICE */}

      <div className="lrc-notice">

        Camera, video preview and GPS monitoring
        are supported.

        Automatic pothole detection requires a
        trained AI model.

        Use prerecorded road videos or test while
        stationary. Do not operate while driving.

      </div>

    </section>

  )

}

export default LiveRoadCamera
