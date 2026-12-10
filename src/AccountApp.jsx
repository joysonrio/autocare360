import Icon from './Icon'
import { useState } from 'react'
import App from './App'
import vehiclePhoto from './assets/vehicle.png'
import { createAccountApi } from './accountApi'

export default function AccountApp() {
  const [session, setSession] = useState(null)
  const [register, setRegister] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const credentials = Object.fromEntries(new FormData(event.currentTarget))
    const api = createAccountApi()
    try {
      await api.login(credentials, register)
      const vehicles = await api.call('vehicles')
      setSession({ api, vehicles, username: credentials.username })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  if (session) {
    return <App account={session} onSignOut={() => setSession(null)} />
  }

  return (
    <main className="account-page">
      <section className="account-content">
        <div className="workspace-brand"><span className="brand-mark"><Icon name="car" /></span>AutoCare360</div>
        <h1>{register ? 'Create account' : 'Sign in'}</h1>
        <p>{register ? 'Set up access to your AutoCare360 garage.' : 'Access your AutoCare360 garage.'}</p>
        <form onSubmit={submit}>
          <label htmlFor="username">Username</label>
          <input id="username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false}
            placeholder={register ? 'Choose a sign-in name' : 'Enter your name'} required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required
            autoComplete={register ? 'new-password' : 'current-password'} />
          {error && <p role="alert">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="cancel-btn" disabled={busy}
              onClick={() => { setRegister(!register); setError('') }}>
              {register ? 'Back to sign in' : 'Create account'}
            </button>
            <button className="save-btn" disabled={busy}>
              {register ? 'Register' : 'Sign in'}
            </button>
          </div>
        </form>
      </section>
      <div className="account-visual">
        <img className="account-photo" src={vehiclePhoto} alt="" />
        <p>Manage your vehicles, service history, and driving tools in one place.</p>
      </div>
    </main>
  )
}
