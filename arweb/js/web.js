(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finoPuntero = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const raiz = document.documentElement;
  const sinIntro = raiz.classList.contains('sin-intro') || reduce;
  try { sessionStorage.setItem('arweb-intro', '1'); } catch (e) {}

  /* Fichas de cristal de la portada: aparecen tras la intro */
  const portada = document.querySelector('.portada');
  setTimeout(() => portada.classList.add('listo'), sinIntro ? 300 : 1900);

  /* Palabra que rota en el titular */
  const rot = document.querySelector('[data-rotativa]');
  if (rot) {
    const palabras = [...rot.children];
    let i = 0;
    palabras[0].classList.add('activa');
    if (!reduce) setInterval(() => {
      const actual = palabras[i];
      i = (i + 1) % palabras.length;
      actual.classList.remove('activa'); actual.classList.add('sale');
      palabras[i].classList.remove('sale'); palabras[i].classList.add('activa');
      setTimeout(() => actual.classList.remove('sale'), 800);
    }, 2400);
  }

  /* Cursor propio */
  const cursor = document.querySelector('.cursor');
  let mx = -100, my = -100, ax = -100, ay = -100;
  if (finoPuntero && !reduce) {
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; cursor.style.setProperty('--x', mx + 'px'); cursor.style.setProperty('--y', my + 'px'); }, { passive: true });
    const sigue = () => { ax += (mx - ax) * 0.18; ay += (my - ay) * 0.18; cursor.style.setProperty('--ax', ax + 'px'); cursor.style.setProperty('--ay', ay + 'px'); requestAnimationFrame(sigue); };
    sigue();
    document.addEventListener('pointerover', (e) => {
      cursor.classList.toggle('sobre', !!e.target.closest('a, button, label, input, textarea'));
      cursor.classList.toggle('arrastra', !!e.target.closest('.navegador'));
    });
    cursor.querySelector('.cursor__texto').textContent = 'Concepto';
  }

  /* Botones con imán */
  if (finoPuntero && !reduce) document.querySelectorAll('.iman').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      b.style.translate = `${(x - r.width / 2) * 0.22}px ${(y - r.height / 2) * 0.3}px`;
      b.style.setProperty('--bx', x + 'px'); b.style.setProperty('--by', y + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });

  /* Paralaje con el ratón en portada */
  if (finoPuntero && !reduce) portada.addEventListener('pointermove', (e) => {
    const cx = e.clientX / innerWidth - 0.5, cy = e.clientY / innerHeight - 0.5;
    portada.querySelectorAll('[data-prof]').forEach((el) => {
      const p = parseFloat(el.dataset.prof);
      el.style.setProperty('--px', (cx * p * -28) + 'px');
      el.style.setProperty('--py', (cy * p * -22) + 'px');
    });
  });

  /* Inclinación 3D de los conceptos */
  if (finoPuntero && !reduce) document.querySelectorAll('.inclinable').forEach((n) => {
    n.addEventListener('pointermove', (e) => {
      const r = n.getBoundingClientRect();
      n.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 10 + 'deg');
      n.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -8 + 'deg');
    });
    n.addEventListener('pointerleave', () => { n.style.setProperty('--rx', '0deg'); n.style.setProperty('--ry', '0deg'); });
  });

  /* Apariciones */
  const vistos = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); vistos.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-aparece], .titulo-barrido').forEach((el) => vistos.observe(el));

  /* Contadores de precio */
  const cuenta = (el, desde, hasta, dur = 900) => {
    if (reduce) { el.textContent = hasta; return; }
    const t0 = performance.now();
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(desde + (hasta - desde) * e);
      if (k < 1) el._anim = requestAnimationFrame(paso);
    };
    cancelAnimationFrame(el._anim);
    el._anim = requestAnimationFrame(paso);
  };
  const contadores = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) { cuenta(e.target, 0, Number(e.target.dataset.cuenta), 1200); contadores.unobserve(e.target); } });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-cuenta]').forEach((el) => contadores.observe(el));

  /* Elementos que dependen del scroll */
  const cab = document.querySelector('.cabecera');
  const barra = document.querySelector('.progreso span');
  const secciones = [...document.querySelectorAll('[data-fondo]')];
  const conceptos = document.querySelector('.conceptos');
  const carril = document.querySelector('[data-carril]');
  const tarjetas = [...carril.querySelectorAll('.concepto')];
  const contador = document.querySelector('[data-contador]');
  const filas = [...document.querySelectorAll('.cinetica__fila')];
  const maqueta = document.querySelector('[data-maqueta]');
  const pasos = [...document.querySelectorAll('.paso')];
  const nombreFase = document.querySelector('[data-fase-nombre]');
  const progFase = document.querySelector('[data-fase-progreso]');
  const proceso = document.querySelector('.proceso__pasos');
  const nombres = { 1: 'Estructura', 2: 'Textos', 3: 'Tu estilo', 4: 'Publicada' };
  maqueta.querySelectorAll('.t').forEach((t, i) => t.style.setProperty('--i', i));
  pasos[0].classList.add('activo');

  const horizontal = () => innerWidth > 960 && !reduce;
  const ajustaPista = () => {
    if (!horizontal()) { conceptos.style.removeProperty('--alto-pista'); carril.style.setProperty('--desplaza', '0px'); return; }
    const sobra = carril.scrollWidth - innerWidth;
    conceptos.style.setProperty('--alto-pista', (innerHeight + Math.max(0, sobra)) + 'px');
  };

  let fase = '1', ultimoY = 0, colorActual = '', tintaActual = '';
  const ponFondo = (color, tinta) => {
    if (color === colorActual && tinta === tintaActual) return;
    colorActual = color; tintaActual = tinta;
    document.body.style.setProperty('--fondo', color);
    document.body.classList.toggle('tinta-oscura', tinta === 'oscura');
  };

  const marco = () => {
    const y = scrollY, h = innerHeight;
    // progreso y cabecera
    barra.style.setProperty('--p', (y / (document.documentElement.scrollHeight - h)).toFixed(4));
    cab.classList.toggle('se-oculta', y > 600 && y > ultimoY + 3);
    if (y < ultimoY - 3) cab.classList.remove('se-oculta');
    ultimoY = y;

    // galería horizontal
    let colorConcepto = null;
    if (horizontal()) {
      const r = conceptos.getBoundingClientRect();
      const recorrido = conceptos.offsetHeight - h;
      const k = Math.min(1, Math.max(0, -r.top / Math.max(1, recorrido)));
      const sobra = carril.scrollWidth - innerWidth;
      carril.style.setProperty('--desplaza', (-k * sobra).toFixed(1) + 'px');
      if (r.top <= 0 && r.bottom >= h) {
        const idx = Math.min(tarjetas.length - 1, Math.round(k * (tarjetas.length - 1)));
        colorConcepto = tarjetas[idx];
        contador.textContent = String(Math.min(idx + 1, 4)).padStart(2, '0');
      }
    }

    // color de fondo según la sección en el centro
    if (colorConcepto) ponFondo(colorConcepto.dataset.color, colorConcepto.dataset.tinta);
    else {
      const centro = h * 0.5;
      const s = secciones.find((el) => { const r = el.getBoundingClientRect(); return r.top <= centro && r.bottom > centro; });
      if (s) ponFondo(s.dataset.fondo, s.dataset.tinta);
    }

    // cinta cinética
    filas.forEach((f) => {
      const r = f.getBoundingClientRect();
      if (r.bottom < -200 || r.top > h + 200) return;
      const v = parseFloat(f.dataset.velocidad);
      f.firstElementChild.style.setProperty('--mueve', (-innerWidth * 0.4 + (r.top - h) * v).toFixed(1) + 'px');
    });

    // proceso
    const linea = h * (innerWidth <= 960 ? 0.72 : 0.5);
    let actual = pasos[0];
    pasos.forEach((p) => { if (p.getBoundingClientRect().top < linea) actual = p; });
    const f = actual.dataset.fase;
    if (f !== fase) {
      if (f >= '3' && fase < '3') { maqueta.classList.remove('cambia-letra'); void maqueta.offsetWidth; maqueta.classList.add('cambia-letra'); }
      fase = f; maqueta.dataset.fase = f; nombreFase.textContent = nombres[f];
      pasos.forEach((p) => p.classList.toggle('activo', p === actual));
    }
    const rp = proceso.getBoundingClientRect();
    progFase.style.setProperty('--progreso', Math.min(1, Math.max(0, (linea - rp.top) / rp.height)).toFixed(3));
  };

  let pendiente = false;
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(() => { pendiente = false; marco(); }); } }, { passive: true });
  addEventListener('resize', () => { ajustaPista(); marco(); });
  addEventListener('load', () => { ajustaPista(); marco(); });
  ajustaPista(); marco();

  /* En móvil: el carril se desliza con el dedo y cambia el color */
  carril.addEventListener('scroll', () => {
    if (horizontal()) return;
    const centro = carril.scrollLeft + carril.clientWidth / 2;
    let mejor = tarjetas[0], dist = Infinity;
    tarjetas.forEach((t) => { const d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - centro); if (d < dist) { dist = d; mejor = t; } });
    ponFondo(mejor.dataset.color, mejor.dataset.tinta);
  }, { passive: true });

  /* Precios de lanzamiento desde js/precios.js */
  if (window.ARWEB) {
    const P = ARWEB.precios, L = ARWEB.lanzamiento;
    const eur = (n) => n.toLocaleString('es-ES') + ' €';
    document.querySelectorAll('[data-p-ahora]').forEach((el) => { el.dataset.cuenta = P[el.dataset.pAhora].ahora; el.textContent = P[el.dataset.pAhora].ahora; });
    document.querySelectorAll('[data-p-despues]').forEach((el) => { el.textContent = eur(P[el.dataset.pDespues].despues); });
    document.querySelectorAll('[data-p-plazas]').forEach((el) => { el.textContent = L.plazas; });
    document.querySelectorAll('[data-p-quedan]').forEach((el) => { el.textContent = Math.max(0, L.plazas - L.ocupadas); });
    document.querySelectorAll('[data-p-ahorro-pct]').forEach((el) => { el.textContent = '−' + Math.round((1 - P.web.ahora / P.web.despues) * 100) + '%'; });
    const puntos = document.querySelector('[data-p-puntos]');
    if (puntos) for (let i = 0; i < L.plazas; i++) { const d = document.createElement('span'); if (i < L.ocupadas) d.className = 'ocupada'; d.style.setProperty('--i', i); puntos.appendChild(d); }
  }

  /* Mantenimiento: mensual / anual */
  const interruptor = document.querySelector('.interruptor');
  const cifra = document.querySelector('[data-precio-mant]');
  const unidad = document.querySelector('[data-unidad-mant]');
  const nota = document.querySelector('[data-nota-mant]');
  const planes = {
    mes: { v: 25, u: '€ / mes + IVA', n: 'O 270 € al año, y te ahorras 30 €.' },
    ano: { v: 270, u: '€ / año + IVA', n: 'Un solo pago al año. Te ahorras 30 € frente al pago mensual.' },
  };
  interruptor.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    const p = planes[b.dataset.plan];
    interruptor.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    interruptor.classList.toggle('anual', b.dataset.plan === 'ano');
    cuenta(cifra, Number(cifra.textContent), p.v, 650);
    unidad.textContent = p.u; nota.textContent = p.n;
    const enl = document.querySelector('[data-enlace-mant]'); if (enl) enl.href = 'contratar.html?mant=' + b.dataset.plan;
  }));

  /* Chispas al enviar */
  const chispas = (el) => {
    if (reduce) return;
    const r = el.getBoundingClientRect();
    const colores = ['#f5f0eb', '#e0857c', '#f2b84b', '#7fd19a'];
    for (let i = 0; i < 26; i++) {
      const c = document.createElement('span');
      c.className = 'chispa';
      const ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 110;
      c.style.left = r.left + r.width / 2 + 'px'; c.style.top = r.top + r.height / 2 + 'px';
      c.style.background = colores[i % colores.length];
      c.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      c.style.setProperty('--dy', Math.sin(ang) * dist - 40 + 'px');
      c.style.setProperty('--dr', (Math.random() * 360) + 'deg');
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1100);
    }
  };

  /* Formulario */
  const form = document.querySelector('[data-formulario]');
  const estado = form.querySelector('[data-estado]');
  const boton = form.querySelector('.boton--enviar');
  const reglas = [
    { campo: 'nombre', ok: (v) => v.trim().length > 1 },
    { campo: 'contacto', ok: (v) => (window.Validar ? (Validar.email(v) || Validar.telefono(v)) : v.trim().length > 5) },
  ];
  const validar = () => {
    let bien = true;
    reglas.forEach(({ campo, ok }) => {
      const input = form.elements[campo];
      const vale = ok(input.value);
      const c = input.closest('.campo');
      c.classList.remove('error'); void c.offsetWidth;
      c.classList.toggle('error', !vale);
      input.setAttribute('aria-invalid', String(!vale));
      input.setAttribute('aria-describedby', 'e-' + campo);
      if (!vale && bien) input.focus();
      bien = bien && vale;
    });
    const casilla = form.elements.privacidad;
    document.getElementById('e-privacidad').classList.toggle('ver', !casilla.checked);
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
      chispas(boton);
    } catch (err) {
      // Si el envío por detrás falla, se envía de la forma normal (Netlify lleva a gracias.html)
      boton.classList.remove('cargando');
      HTMLFormElement.prototype.submit.call(form);
      return;
    } finally {
      boton.classList.remove('cargando');
    }
  });
})();
