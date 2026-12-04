// Configuración usada con `ng build` (producción, desplegada en Vercel).
// La API se llama en la misma dirección de la app (/api): vercel.json reenvía
// /api/... al backend (https://fiao-api.vercel.app), así no hace falta CORS.
export const environment = {
  apiUrl: '/api',
};
