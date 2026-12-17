import { consultarWorkersAI } from '../services/cloudflareAi.service.js'

const MAX_MESSAGE_LENGTH = 500

const RESPUESTA_DESHABILITADA =
  'El asistente de IA no está disponible en este momento. Podés continuar tu consulta por WhatsApp desde la tienda.'

const RESPUESTA_NO_DISPONIBLE =
  'No pude conectarte con el asistente en este momento. Podés continuar tu consulta por WhatsApp desde la tienda.'

const RESPUESTA_LIMITE =
  'El asistente llegó a su límite diario y está temporalmente no disponible. Podés continuar tu consulta por WhatsApp desde la tienda.'

const esObjetoPlano = (valor) =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor)

const responderNoDisponible = (res, status, respuesta) =>
  res.status(status).json({
    disponible: false,
    respuesta,
    mensaje: respuesta
  })

export const responderChat = async (req, res) => {
  if (!esObjetoPlano(req.body)) {
    return res.status(400).json({
      mensaje: 'El cuerpo de la solicitud debe ser un objeto JSON.'
    })
  }

  const { message } = req.body

  if (typeof message !== 'string') {
    return res.status(400).json({
      mensaje: 'El campo "message" es obligatorio y debe ser texto.'
    })
  }

  const mensajeNormalizado = message.trim()

  if (!mensajeNormalizado) {
    return res.status(400).json({
      mensaje: 'El mensaje no puede estar vacío.'
    })
  }

  if (mensajeNormalizado.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      mensaje: `El mensaje no puede superar los ${MAX_MESSAGE_LENGTH} caracteres.`
    })
  }

  try {
    const resultado = await consultarWorkersAI(mensajeNormalizado)

    if (resultado.ok) {
      return res.status(200).json({
        disponible: true,
        respuesta: resultado.respuesta
      })
    }

    if (resultado.tipo === 'limite') {
      return responderNoDisponible(res, 429, RESPUESTA_LIMITE)
    }

    if (
      resultado.tipo === 'deshabilitada' ||
      resultado.tipo === 'configuracion_incompleta' ||
      resultado.tipo === 'modelo_no_permitido'
    ) {
      return responderNoDisponible(res, 200, RESPUESTA_DESHABILITADA)
    }

    return responderNoDisponible(res, 503, RESPUESTA_NO_DISPONIBLE)
  } catch {
    console.error('[CHAT] Error inesperado al procesar la consulta.')
    return responderNoDisponible(res, 503, RESPUESTA_NO_DISPONIBLE)
  }
}
