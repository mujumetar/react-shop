import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { LoaderProvider } from './LoaderContaxt.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'

createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <LoaderProvider>
      <StrictMode>
        <App />
      </StrictMode>
    </LoaderProvider>
  </ErrorBoundary>
  ,
)
