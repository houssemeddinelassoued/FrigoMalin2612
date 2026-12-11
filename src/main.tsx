import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { OfflineBanner } from './OfflineBanner.tsx'
import { registerServiceWorker } from './offline.ts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OfflineBanner />
    <App />
  </StrictMode>,
)

registerServiceWorker()
