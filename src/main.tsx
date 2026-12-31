import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { App } from './App'
import './index.css'

const root = createRoot(document.getElementById('root')!)
flushSync(() => root.render(<StrictMode><App /></StrictMode>))

// Sections exist only after the first render, so deep links such as #projects need a nudge.
if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
