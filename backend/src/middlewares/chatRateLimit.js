import rateLimit from 'express-rate-limit'

/**
 * Protección básica contra abuso del endpoint de chat.
 * Limita por IP usando la IP real (app.set trust proxy en server.js).
 */
export const limiteChat = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    mensaje: 'Demasiadas consultas al asistente. Intentá nuevamente en unos minutos.'
  }
})
