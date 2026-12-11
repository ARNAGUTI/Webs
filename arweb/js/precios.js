/* ===== Precios y pagos de ARWEB: cambia aquí los números y se actualiza toda la web ===== */
window.ARWEB = {
  // Precio de lanzamiento para los primeros negocios
  lanzamiento: { plazas: 10, ocupadas: 0 },
  precios: {
    web:     { ahora: 400, despues: 600 },  // pago único (+ IVA)
    agenda:  { ahora: 35,  despues: 50 },   // pago único (+ IVA)
    mantMes: { ahora: 25 },                 // al mes (+ IVA)
    mantAno: { ahora: 270 },                // al año (+ IVA)
  },
  iva: 0.21,
  irpf: 0.15, // solo a autónomos y empresas
  // Enlaces de pago de Stripe para la señal (50 %). Pega aquí cada enlace cuando lo crees en Stripe.
  stripe: {
    'web-particular': '',
    'web-profesional': '',
    'webagenda-particular': '',
    'webagenda-profesional': '',
  },
};
