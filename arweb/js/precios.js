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
  // Enlaces de pago de Stripe para la señal (50 %). Si cambias un precio, crea un enlace nuevo en Stripe con el importe nuevo y pégalo aquí.
  stripe: {
    'web-particular': 'https://buy.stripe.com/7sYdR3aFS5PCcIH0jC3ks02',
    'web-profesional': 'https://buy.stripe.com/bJe5kxg0ca5S5gfc2k3ks03',
    'webagenda-particular': 'https://buy.stripe.com/28E28l29m6TG7onaYg3ks04',
    'webagenda-profesional': 'https://buy.stripe.com/eVqfZb29mdi4gYXgiA3ks05',
  },
};
