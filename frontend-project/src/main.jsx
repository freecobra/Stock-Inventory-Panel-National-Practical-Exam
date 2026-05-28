// src/main.jsx
// The React application entry point.
// Renders the App component into the #root div in index.html.

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'   // ← Import global styles (includes Tailwind)
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>,
)
