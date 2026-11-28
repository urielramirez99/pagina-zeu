const esErrorDeValidacion = (error) => error?.name === 'ValidationError'
const esErrorDeCast = (error) => error?.name === 'CastError'
const esValorDuplicado = (error) => error?.code === 11000

/**
 * Responde errores de forma uniforme.
 * El detalle técnico queda solo en los logs del servidor; el cliente recibe
 * siempre un mensaje seguro bajo la clave `mensaje` (compatibilidad con el frontend).
 */
export const responderConError = (
  res,
  error,
  { status = 500, mensaje = 'Error interno del servidor' } = {}
) => {
  console.error('[ERROR INTERNO]', error?.stack || error)

  if (error?.statusCode) {
    return res
      .status(error.statusCode)
      .json({ mensaje: error.mensajePublico || 'Solicitud rechazada' })
  }

  if (esErrorDeValidacion(error)) {
    const detalles = Object.values(error.errors || {})
      .map((detalle) => detalle.message)
      .join('. ')
    return res.status(400).json({ mensaje: detalles || 'Datos inválidos' })
  }

  if (esErrorDeCast(error)) {
    return res.status(400).json({ mensaje: 'ID no válido' })
  }

  if (esValorDuplicado(error)) {
    return res.status(400).json({ mensaje: 'El valor ya está registrado' })
  }

  return res.status(status).json({ mensaje })
}

export const rutaNoEncontrada = (req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' })
}

export const manejadorErrores = (error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ mensaje: 'JSON inválido en la solicitud' })
  }

  return responderConError(res, error)
}
