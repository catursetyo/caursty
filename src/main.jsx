import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import "@fontsource/space-grotesk/latin-400.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/poppins/latin-300.css";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/inter/latin-300.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/dm-sans/latin-300.css";
import "@fontsource/dm-sans/latin-400.css";

if (
  window.location.pathname === '/' &&
  window.location.hash &&
  performance.getEntriesByType('navigation')[0]?.type === 'reload'
) {
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
}

// React takes over the build-time preview tags on client navigation.
document.querySelectorAll('head [data-static-route]').forEach((tag) => tag.remove())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
