# ARWEB · web propia

Web estática (HTML + CSS + JS, sin compilar). Rediseño 11/12/2026: fuentes Fraunces y Figtree alojadas en fonts/, animación de la web construyéndose en la sección "Así nace tu web" (js/web.js). Se publica tal cual en Netlify arrastrando esta carpeta a app.netlify.com/drop o conectando el repo.

- `index.html`: portada, trabajos, cómo trabajo, precios y contacto.
- `aviso-legal.html`: aviso legal y privacidad. PENDIENTE: nombre completo, NIF y domicilio fiscal.
- `gracias.html`: página tras enviar el formulario.
- Formulario: Netlify Forms (los mensajes se ven en Netlify > Forms; se puede activar aviso por email).
- Contacto: solo email arnaguti07@gmail.com y formulario (sin teléfono, decisión del usuario).
- Trabajos: sección quitada (11/12/2026) hasta que los clientes firmen la autorización para usar su web en el portfolio. Capturas guardadas aparte en D:\Webs\arweb-capturas-trabajos para volver a ponerla.

- Versión portfolio (11/12/2026): intro con el logo, cursor propio, cabecera de cristal, galería horizontal de 4 conceptos inventados (Estudi Mar, Nord Barber, Cafè Lluna, Taller Roda), fondo que cambia de color al bajar, cinta de texto en movimiento, precios y formulario en cristal.
- Contratación (11/12/2026): contratar.html (4 pasos, ticket con total, IVA e IRPF) envía el formulario "contratacion" a Netlify Forms. Precios, plazas de lanzamiento y enlaces de Stripe se cambian en js/precios.js.
- Stripe: crea 4 enlaces de pago (Payment Links) de importe fijo para la señal y pégalos en js/precios.js (web particular / web profesional / web+agenda particular / web+agenda profesional). Mientras estén vacíos, al terminar el pedido se avisa de que el enlace de pago se envía por email.
- condiciones.html: condiciones de contratación. Revisar con el gestor.
- Sobre mí: el retrato es un monograma "A". Para poner una foto, guardar img/arnau.jpg y seguir el comentario en index.html.
- Precio de lanzamiento: cuando se acaben las plazas, subir de verdad al precio habitual (si no, el "precio habitual" tachado sería engañoso).
- Stripe: cada Payment Link debe tener, en «Después del pago», «Redirigir a tu web»: https://TU-SITIO.netlify.app/pago-recibido.html. El nº de pedido (ARW-...) llega a Stripe como client_reference_id y en el email de Netlify.
