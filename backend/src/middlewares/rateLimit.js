import rateLimit from 'express-rate-limit'

/**
 * Protección contra fuerza bruta en /api/auth/login.
 * Solo cuentan los intentos fallidos: un login correcto no incrementa el contador.
 */
export const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    mensaje: 'Demasiados intentos fallidos. Intentá nuevamente en 15 minutos.'
  }
})
