import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import './index.css'
import App from './App.tsx'

const el = document.getElementById('root')!
// Render the app in place of the page text written for search engines (hidden until now),
// then show it, all before the browser paints, so that text never flashes on screen.
flushSync(() => createRoot(el).render(
  <StrictMode>
    <App />
  </StrictMode>,
))
el.removeAttribute('data-prerender')
