(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Cabecera: fondo al bajar, se esconde bajando y vuelve al subir */
  const cab = document.querySelector('[data-cabecera]');
  let ultimo = 0;
  const alDesplazar = () => {
    const y = scrollY;
    cab.classList.toggle('es-fija', y > 24);
    cab.classList.toggle('se-oculta', y > 500 && y > ultimo + 4);
    if (y < ultimo - 4 || y < 500) cab.classList.remove('se-oculta');
    ultimo = y;
  };
  addEventListener('scroll', alDesplazar, { passive: true });
  alDesplazar();

  /* Apariciones */
  const vistos = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); vistos.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-aparece]').forEach((el) => vistos.observe(el));

  /* Proceso: la maqueta cambia de fase según el paso que estás leyendo */
  const maqueta = document.querySelector('[data-maqueta]');
  const pasos = [...document.querySelectorAll('.paso')];
  const nombres = { 1: 'Estructura', 2: 'Textos', 3: 'Tu estilo', 4: 'Publicada' };
  const nombre = document.querySelector('[data-fase-nombre]');
  const barra = document.querySelector('[data-fase-progreso]');
  maqueta.querySelectorAll('.t').forEach((t, i) => t.style.setProperty('--i', i));
  let fase = '1';
  const ponerFase = (f) => {
    if (f === fase) return;
    if (f >= '3' && fase < '3') { maqueta.classList.remove('cambia-letra'); void maqueta.offsetWidth; maqueta.classList.add('cambia-letra'); }
    fase = f;
    maqueta.dataset.fase = f;
    nombre.textContent = nombres[f];
    pasos.forEach((p) => p.classList.toggle('activo', p.dataset.fase === f));
  };
  pasos[0].classList.add('activo');
  const proceso = document.querySelector('.proceso__pasos');
  let pendiente = false;
  const medir = () => {
    pendiente = false;
    const centro = innerHeight * (innerWidth <= 960 ? 0.72 : 0.5);
    let actual = pasos[0];
    pasos.forEach((p) => { if (p.getBoundingClientRect().top < centro) actual = p; });
    ponerFase(actual.dataset.fase);
    const r = proceso.getBoundingClientRect();
    const prog = Math.min(1, Math.max(0, (centro - r.top) / r.height));
    barra.style.setProperty('--progreso', prog.toFixed(3));
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(medir); } }, { passive: true });
  addEventListener('resize', medir);
  medir();

  /* Mantenimiento: mensual / anual */
  const interruptor = document.querySelector('.interruptor');
  const cifra = document.querySelector('[data-precio-mant]');
  const unidad = document.querySelector('[data-unidad-mant]');
  const nota = document.querySelector('[data-nota-mant]');
  const planes = {
    mes: { v: 25, u: '€ / mes + IVA', n: 'O 270 € al año, y te ahorras 30 €.' },
    ano: { v: 270, u: '€ / año + IVA', n: 'Un solo pago al año. Te ahorras 30 € frente al pago mensual.' },
  };
  let anim;
  const contar = (desde, hasta) => {
    cancelAnimationFrame(anim);
    if (reduce) { cifra.textContent = hasta; return; }
    const t0 = performance.now(), dur = 650;
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      cifra.textContent = Math.round(desde + (hasta - desde) * e);
      if (k < 1) anim = requestAnimationFrame(paso);
    };
    anim = requestAnimationFrame(paso);
  };
  interruptor.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    const p = planes[b.dataset.plan];
    if (b.getAttribute('aria-pressed') === 'true') return;
    interruptor.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    interruptor.classList.toggle('anual', b.dataset.plan === 'ano');
    contar(Number(cifra.textContent), p.v);
    unidad.textContent = p.u;
    nota.textContent = p.n;
  }));

  /* Formulario: validación y envío a Netlify sin salir de la página */
  const form = document.querySelector('[data-formulario]');
  const estado = form.querySelector('[data-estado]');
  const boton = form.querySelector('.boton--enviar');
  const reglas = [
    { campo: 'nombre', ok: (v) => v.trim().length > 1 },
    { campo: 'contacto', ok: (v) => /@/.test(v) || v.replace(/\D/g, '').length >= 9 },
  ];
  const validar = () => {
    let bien = true;
    reglas.forEach(({ campo, ok }) => {
      const input = form.elements[campo];
      const vale = ok(input.value);
      input.closest('.campo').classList.toggle('error', !vale);
      input.setAttribute('aria-invalid', String(!vale));
      input.setAttribute('aria-describedby', 'e-' + campo);
      if (!vale && bien) input.focus();
      bien = bien && vale;
    });
    const casilla = form.elements.privacidad;
    const errCasilla = document.getElementById('e-privacidad');
    errCasilla.classList.toggle('ver', !casilla.checked);
    if (!casilla.checked && bien) casilla.focus();
    return bien && casilla.checked;
  };
  form.addEventListener('input', (e) => {
    const c = e.target.closest('.campo');
    if (c && c.classList.contains('error')) {
      const r = reglas.find((x) => x.campo === e.target.name);
      if (r && r.ok(e.target.value)) { c.classList.remove('error'); e.target.setAttribute('aria-invalid', 'false'); }
    }
    if (e.target.name === 'privacidad' && e.target.checked) document.getElementById('e-privacidad').classList.remove('ver');
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    estado.textContent = '';
    if (!validar()) return;
    boton.disabled = true; boton.classList.add('cargando');
    try {
      const datos = new URLSearchParams(new FormData(form)).toString();
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: datos });
      if (!r.ok) throw new Error(r.status);
      form.classList.add('enviado');
      estado.textContent = 'Gracias, ya tengo tu mensaje. Te respondo en cuanto pueda.';
    } catch (err) {
      estado.textContent = 'No se ha podido enviar. Prueba otra vez o escríbeme a arnaguti07@gmail.com.';
      boton.disabled = false;
    } finally {
      boton.classList.remove('cargando');
    }
  });
})();
