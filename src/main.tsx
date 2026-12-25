import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Self-hosted variable editorial typography: Newsreader (optical-size serif) + Geist + Geist Mono
import '@fontsource-variable/newsreader/opsz.css'
import '@fontsource-variable/newsreader/opsz-italic.css'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'

import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
