import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fontlar.css'
import './index.css'
import App from './App'
import { gorunumUygula } from './lib/gorunum'

gorunumUygula()

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
