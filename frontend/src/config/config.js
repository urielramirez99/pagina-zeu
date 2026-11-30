const apiUrl = import.meta.env.VITE_API_URL?.trim();

if (!apiUrl) {
  const mensaje =
    '[Zeu Import] Falta VITE_API_URL en frontend/.env. Sin ella no se pueden construir las URLs de la API.';

  if (import.meta.env.DEV) {
    console.error(mensaje);
  } else {
    console.error('[Zeu Import] La configuración de la API está incompleta.');
  }
}

export const CONFIG = {
  WHATSAPP_NUMBER: import.meta.env.VITE_WHATSAPP_NUMBER,
  API_URL: apiUrl ?? ''
};
