import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { ProtoApp } from './proto/ProtoApp'
import { loadChannels } from './live/api'
import './index.css'

// Por defecto se abre el asistente real (conectado al backend RAG). El archivo de diseño completo
// (investigación, wireframes, sistema de diseño, galerías) sigue disponible en  /?docs
const docs = new URLSearchParams(location.search).has('docs')

async function start() {
  if (!docs) await loadChannels().catch(() => {}) // canales de ayuda desde la configuración del backend
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      {docs ? (
        <App />
      ) : (
        <div className="h-dvh w-full">
          <ProtoApp live />
        </div>
      )}
    </React.StrictMode>,
  )
}
start()
