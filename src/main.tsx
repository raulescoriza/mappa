import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// The fonts are bundled with the app (Fontsource), not loaded from Google:
// no visitor's IP address goes to a third party just to draw text.
import '@fontsource-variable/fraunces'
import '@fontsource-variable/dm-sans'
import './index.css'
import './ui/ui.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
