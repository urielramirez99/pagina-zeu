import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CONFIG } from '../config/config.js'
import '../styles/chatAssistant.css'

const MENSAJE_INICIAL =
  '¡Hola! Soy el asistente de Zeu Import. ¿En qué puedo ayudarte? Podés consultarme sobre nuestros perfumes, marcas y productos.'

const MAX_MESSAGE_LENGTH = 500

const crearMensaje = (role, content, extra = {}) => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  role,
  content,
  ...extra
})

const obtenerMensajeWhatsApp = () =>
  'https://wa.me/' +
  encodeURIComponent(CONFIG.WHATSAPP_NUMBER || '') +
  '?text=' +
  encodeURIComponent('Hola Zeu Import, quisiera hacer una consulta.')

const ChatAssistant = () => {
  const location = useLocation()
  const [abierto, setAbierto] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)
  const [errorConexion, setErrorConexion] = useState('')
  const [mostrarWhatsApp, setMostrarWhatsApp] = useState(false)
  const [mensajes, setMensajes] = useState([
    crearMensaje('assistant', MENSAJE_INICIAL)
  ])
  const listaRef = useRef(null)
  const inputRef = useRef(null)

  const esRutaAdmin = location.pathname.startsWith('/admin')

  useEffect(() => {
    if (abierto) {
      inputRef.current?.focus()
    }
  }, [abierto])

  useEffect(() => {
    if (listaRef.current) {
      listaRef.current.scrollTop = listaRef.current.scrollHeight
    }
  }, [mensajes, cargando, abierto])

  if (esRutaAdmin) {
    return null
  }

  const enviarMensaje = async (event) => {
    event.preventDefault()

    if (cargando) return

    const texto = mensaje.trim()
    if (!texto) return
    if (texto.length > MAX_MESSAGE_LENGTH) {
      setErrorConexion(`El mensaje no puede superar los ${MAX_MESSAGE_LENGTH} caracteres.`)
      return
    }

    if (!CONFIG.API_URL) {
      setErrorConexion('No se pudo conectar con el asistente en este momento.')
      setMostrarWhatsApp(true)
      return
    }

    setErrorConexion('')
    setMensajes((prev) => [...prev, crearMensaje('user', texto)])
    setMensaje('')
    setCargando(true)

    try {
      const response = await fetch(`${CONFIG.API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: texto })
      })

      let data = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (!response.ok) {
        const mensajeError =
          data?.mensaje || 'No se pudo obtener una respuesta del asistente.'
        setMensajes((prev) => [
          ...prev,
          crearMensaje('assistant', mensajeError)
        ])
        setMostrarWhatsApp(true)
        return
      }

      const respuesta =
        typeof data?.respuesta === 'string' && data.respuesta.trim()
          ? data.respuesta
          : 'No se recibió una respuesta válida del asistente.'

      setMensajes((prev) => [...prev, crearMensaje('assistant', respuesta)])

      if (data?.disponible === false) {
        setMostrarWhatsApp(true)
      }
    } catch {
      setErrorConexion(
        'No se pudo conectar con el asistente. Intentá nuevamente en unos momentos.'
      )
      setMostrarWhatsApp(true)
    } finally {
      setCargando(false)
    }
  }

  return (
    <>
      {abierto && (
        <section
          id="asistente-zeu-panel"
          className="chat-panel"
          aria-label="Asistente Zeu"
        >
          <header className="chat-header">
            <div>
              <h2 className="chat-header-title">Asistente Zeu</h2>
              <p className="chat-header-subtitle">Consultas sobre perfumes y productos</p>
            </div>
            <button
              type="button"
              className="chat-close"
              onClick={() => setAbierto(false)}
              aria-label="Cerrar chat"
            >
              <span aria-hidden="true">×</span>
            </button>
          </header>

          <div className="chat-messages" ref={listaRef} role="log" aria-label="Mensajes del chat">
            {mensajes.map((item) => (
              <div
                key={item.id}
                className={`chat-message ${
                  item.role === 'user' ? 'chat-message-user' : 'chat-message-assistant'
                }`}
              >
                <span>{item.content}</span>
              </div>
            ))}

            {cargando && (
              <div className="chat-typing" aria-label="El asistente está escribiendo">
                <span></span>
                <span></span>
                <span></span>
              </div>
            )}
          </div>

          {errorConexion && (
            <div className="chat-status chat-status-error" role="status">
              {errorConexion}
            </div>
          )}

          {mostrarWhatsApp && CONFIG.WHATSAPP_NUMBER && (
            <div className="chat-whatsapp">
              <a
                className="chat-whatsapp-link"
                href={obtenerMensajeWhatsApp()}
                target="_blank"
                rel="noreferrer noopener"
              >
                Continuar consulta por WhatsApp
              </a>
            </div>
          )}

          <form className="chat-form" onSubmit={enviarMensaje}>
            <input
              ref={inputRef}
              className="chat-input"
              type="text"
              name="message"
              placeholder="Escribí tu consulta..."
              value={mensaje}
              onChange={(e) => {
                setMensaje(e.target.value)
                if (errorConexion) setErrorConexion('')
              }}
              maxLength={MAX_MESSAGE_LENGTH}
              autoComplete="off"
              disabled={cargando}
              aria-label="Escribí tu consulta"
            />
            <button
              type="submit"
              className="chat-send"
              disabled={cargando || !mensaje.trim()}
            >
              Enviar
            </button>
          </form>
          <p className="chat-hint">El asistente puede tardar en responder.</p>
        </section>
      )}

      <button
        type="button"
        className="chat-fab"
        onClick={() => setAbierto((prev) => !prev)}
        aria-label={abierto ? 'Cerrar asistente Zeu' : 'Abrir asistente Zeu'}
        aria-expanded={abierto}
        aria-controls="asistente-zeu-panel"
      >
        {abierto ? (
          <span aria-hidden="true" style={{ fontSize: '1.5rem', lineHeight: 1 }}>×</span>
        ) : (
          <svg className="chat-fab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <path d="M8 9h8M8 13h5" />
          </svg>
        )}
      </button>
    </>
  )
}

export default ChatAssistant
