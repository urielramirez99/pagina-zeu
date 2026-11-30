const MENSAJES_POR_ESTADO = {
  403: 'Acceso denegado: el origen o el usuario no está autorizado para esta operación.',
  429: 'Demasiadas solicitudes. Esperá unos minutos e intentá nuevamente.',
  500: 'Error interno del servidor. Intentá nuevamente más tarde.'
};

const MENSAJE_RED = 'No se pudo conectar con el servidor. Revisá tu conexión e intentá nuevamente.';
const MENSAJE_GENERICO = 'No se pudo completar la operación. Intentá nuevamente.';

export class ErrorApi extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
  }
}

const leerCuerpo = async (response) => {
  try {
    return await response.json();
  } catch {
    if (response.ok) {
      throw new ErrorApi(response.status, 'La respuesta del servidor no es válida.');
    }

    return null;
  }
};

export const fetchAdmin = async (url, { autenticada = false, ...opciones } = {}) => {
  const headers = { ...(opciones.headers || {}) };

  if (autenticada) {
    const token = localStorage.getItem('token_zeus');

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;

  try {
    response = await fetch(url, { ...opciones, headers });
  } catch (error) {
    console.error('[Zeu Import] Error de red en el panel:', error);
    throw new ErrorApi(0, MENSAJE_RED);
  }

  const data = await leerCuerpo(response);

  if (!response.ok) {
    const mensaje = MENSAJES_POR_ESTADO[response.status]
      || (data && typeof data.mensaje === 'string' && data.mensaje)
      || `No se pudo completar la solicitud (HTTP ${response.status}).`;

    throw new ErrorApi(response.status, mensaje);
  }

  return data;
};

export const mensajeErrorApi = (error, alSesionExpirada) => {
  if (error instanceof ErrorApi && error.status === 401) {
    alSesionExpirada();
    return '';
  }

  if (error instanceof ErrorApi) {
    return error.message;
  }

  console.error('[Zeu Import] Error inesperado en el panel:', error);
  return MENSAJE_GENERICO;
};
