import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AccountApp from './AccountApp.jsx'
import './design.css'

const Root = import.meta.env.VITE_ACCOUNT_MODE === 'false' ? App : AccountApp

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
