(() => {
  const C = window.ARWEB, P = C.precios;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  const r2 = (n) => Math.round(n * 100) / 100;

  document.querySelectorAll('[data-precio]').forEach((el) => { el.textContent = eur(P[el.dataset.precio].ahora); });
  document.querySelectorAll('[data-habitual]').forEach((el) => { const d = P[el.dataset.habitual].despues; el.textContent = d ? 'después ' + eur(d) : ''; });
  document.querySelectorAll('[data-ahorro-anual]').forEach((el) => { el.textContent = eur(P.mantMes.ahora * 12 - P.mantAno.ahora); });

  const form = document.querySelector('[data-pedido]');
  const pista = form.querySelector('[data-pista]');
  const pasos = [...form.querySelectorAll('[data-paso]')];
  const marcas = [...form.querySelectorAll('.pasos-pedido li')];
  const bAtras = form.querySelector('[data-atras]');
  const bSig = form.querySelector('[data-siguiente]');
  const bConf = form.querySelector('[data-confirmar]');
  const ticket = document.querySelector('[data-ticket]');
  let paso = 1;
  // Número de pedido: sirve para cruzar el pedido de Netlify con el pago de Stripe
  const idPedido = 'ARW-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  form.querySelector('[data-campo-pedido]').value = idPedido;

  // Preselección desde los botones de precios (?agenda=1&mant=mes)
  const q = new URLSearchParams(location.search);
  if (q.get('agenda') === '1') form.elements.agenda.checked = true;
  if (q.get('mant') === 'mes') form.querySelector('[name=mantenimiento][value=Mensual]').checked = true;
  if (q.get('mant') === 'ano') form.querySelector('[name=mantenimiento][value=Anual]').checked = true;

  const calcula = () => {
    const agenda = form.elements.agenda.checked;
    const mant = form.elements.mantenimiento.value;
    const tipo = form.elements.facturar_como.value;
    const profesional = tipo !== 'Particular';
    const lineas = [{ t: 'Web a medida', p: P.web.ahora, d: P.web.despues }];
    if (agenda) lineas.push({ t: 'Agenda de citas', p: P.agenda.ahora, d: P.agenda.despues });
    const base = lineas.reduce((s, l) => s + l.p, 0);
    const iva = r2(base * C.iva), irpf = profesional ? r2(base * C.irpf) : 0;
    const total = r2(base + iva - irpf);
    const senalBase = base / 2;
    const senal = r2(senalBase + senalBase * C.iva - (profesional ? senalBase * C.irpf : 0));
    const ahorro = lineas.reduce((s, l) => s + ((l.d || l.p) - l.p), 0);
    const clave = (agenda ? 'webagenda' : 'web') + '-' + (profesional ? 'profesional' : 'particular');
    return { agenda, mant, tipo, profesional, lineas, base, iva, irpf, total, senal, ahorro, clave };
  };

  const pinta = () => {
    const c = calcula();
    const ul = ticket.querySelector('[data-lineas]');
    ul.innerHTML = '';
    c.lineas.forEach((l) => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${l.t}</span><span>${l.d ? `<s>${eur(l.d)}</s>` : ''}<b>${eur(l.p)}</b></span>`;
      ul.appendChild(li);
    });
    if (c.mant !== 'Sin mantenimiento') {
      const li = document.createElement('li');
      li.className = 'ticket__mant';
      li.innerHTML = `<span>Mantenimiento ${c.mant.toLowerCase()}</span><span><b>${c.mant === 'Mensual' ? eur(P.mantMes.ahora) + '/mes' : eur(P.mantAno.ahora) + '/año'}</b></span>`;
      ul.appendChild(li);
    }
    const set = (k, v) => { const el = ticket.querySelector(`[data-t="${k}"]`); if (el.textContent !== v) { el.textContent = v; if (!reduce) { el.classList.remove('late'); void el.offsetWidth; el.classList.add('late'); } } };
    set('base', eur(c.base)); set('iva', eur(c.iva)); set('irpf', '−' + eur(c.irpf)); set('total', eur(c.total)); set('senal', eur(c.senal));
    ticket.querySelector('[data-fila-irpf]').hidden = !c.profesional;
    ticket.querySelector('[data-nota-mant]').textContent = c.mant !== 'Sin mantenimiento' ? 'El mantenimiento empieza a contar cuando la web esté publicada.' : '';
    ticket.querySelector('[data-ahorro]').textContent = c.ahorro > 0 ? `Con el precio de lanzamiento te ahorras ${eur(c.ahorro)} frente al precio habitual.` : '';
    const etiqueta = form.querySelector('[data-etiqueta-fiscal]');
    etiqueta.textContent = c.tipo === 'Empresa' ? 'Razón social' : 'Nombre para la factura';
    form.querySelector('[data-error-fiscal]').textContent = c.tipo === 'Empresa' ? 'Pon la razón social tal como sale en el CIF (ej.: Reformas Badalona S.L.).' : 'Pon el nombre que saldrá en la factura (ej.: Ana García López).';
    form.querySelector('[data-etiqueta-nif]').textContent = c.tipo === 'Empresa' ? 'CIF' : 'DNI o NIE';
    return c;
  };
  form.addEventListener('change', pinta);
  pinta();

  // Validación por paso
  const V = window.Validar;
  const errNif = form.querySelector('#p-nif').closest('.campo').querySelector('.campo__error');
  const reglas = {
    nombre_negocio: (v) => v.trim().length > 1,
    nombre: (v) => v.trim().split(/\s+/).length >= 2,
    email: V.email,
    telefono: V.telefono,
    nombre_fiscal: (v) => v.trim().length > 2,
    nif: (v) => { const r = V.nif(v, form.elements.facturar_como.value); errNif.textContent = r.msg || ''; return r.ok; },
    direccion_fiscal: (v) => v.trim().length > 5 && /\d/.test(v),
  };
  const ventana = form.querySelector('.pedido__ventana');
  const ajustaAltura = () => { ventana.style.height = pasos[paso - 1].offsetHeight + 'px'; };
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(ajustaAltura); pasos.forEach((p) => ro.observe(p)); }
  const cajaErrores = form.querySelector('[data-errores]');
  const nombreCampo = (i) => (i.closest('.campo')?.querySelector('label')?.childNodes[0]?.textContent || i.name).trim();
  const valida = (n) => {
    let bien = true;
    const fallan = [];
    pasos[n - 1].querySelectorAll('input[required], textarea[required]').forEach((i) => {
      if (i.type === 'checkbox') return;
      const ok = reglas[i.name] ? reglas[i.name](i.value) : !!i.value.trim();
      const c = i.closest('.campo');
      c.classList.remove('error'); void c.offsetWidth;
      c.classList.toggle('error', !ok);
      i.setAttribute('aria-invalid', String(!ok));
      if (!ok && bien) i.focus({ preventScroll: true });
      if (!ok) fallan.push(nombreCampo(i));
      bien = bien && ok;
    });
    if (n === 4) {
      const ok = form.elements.acepto.checked;
      form.querySelector('[data-error-acepto]').classList.toggle('ver', !ok);
      if (!ok) fallan.push('aceptar las condiciones');
      bien = bien && ok;
    }
    cajaErrores.hidden = bien;
    if (!bien) {
      cajaErrores.innerHTML = `<b>${fallan.length === 1 ? 'Falta un dato por revisar' : `Faltan ${fallan.length} datos por revisar`}:</b> ${fallan.join(', ')}. Te lo marco en rojo justo debajo de cada campo.`;
      cajaErrores.classList.remove('sacude'); void cajaErrores.offsetWidth; cajaErrores.classList.add('sacude');
    }
    requestAnimationFrame(ajustaAltura);
    return bien;
  };
  form.addEventListener('input', (e) => {
    const c = e.target.closest('.campo');
    if (c && c.classList.contains('error') && reglas[e.target.name] && reglas[e.target.name](e.target.value)) c.classList.remove('error');
    if (e.target.name === 'acepto' && e.target.checked) form.querySelector('[data-error-acepto]').classList.remove('ver');
    if (!form.querySelector('.campo.error, .campo__error.ver')) cajaErrores.hidden = true;
    requestAnimationFrame(ajustaAltura);
  });

  form.elements.nif.addEventListener('blur', (e) => { e.target.value = V.limpia(e.target.value); });
  form.addEventListener('change', (e) => {
    if (e.target.name === 'facturar_como' && form.elements.nif.value) {
      const c = form.elements.nif.closest('.campo');
      c.classList.toggle('error', !reglas.nif(form.elements.nif.value));
    }
  });

  const textoResumen = (c) => {
    const f = form.elements;
    const estilos = [...form.querySelectorAll('[name=estilo]:checked')].map((x) => x.value).join(', ') || '—';
    return [
      `Pedido: ${idPedido}`,
      `Plan: ${c.lineas.map((l) => `${l.t} ${eur(l.p)}`).join(' + ')} · Mantenimiento: ${c.mant}`,
      `Base ${eur(c.base)} · IVA ${eur(c.iva)}${c.profesional ? ` · IRPF −${eur(c.irpf)}` : ''} · Total ${eur(c.total)} · Señal ${eur(c.senal)}`,
      `Negocio: ${f.nombre_negocio.value} (${f.sector.value || '—'}) · ${f.direccion_negocio.value || '—'}`,
      `Estilo: ${estilos} · Idiomas: ${f.idiomas.value} · Dominio: ${f.dominio.value}`,
      `Factura: ${c.tipo} · ${f.nombre_fiscal.value} · ${f.nif.value} · ${f.direccion_fiscal.value}`,
    ].join('\n');
  };

  const pintaFinal = () => {
    const c = calcula(), f = form.elements;
    const caja = form.querySelector('[data-resumen-final]');
    const fila = (t, v) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;
    const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    caja.innerHTML = `<dl>
      ${fila('Plan', c.lineas.map((l) => l.t).join(' + ') + (c.mant !== 'Sin mantenimiento' ? ` + mantenimiento ${c.mant.toLowerCase()}` : ''))}
      ${fila('Negocio', esc(f.nombre_negocio.value) + (f.sector.value ? ` · ${esc(f.sector.value)}` : ''))}
      ${fila('Contacto', `${esc(f.nombre.value)} · ${esc(f.email.value)} · ${esc(f.telefono.value)}`)}
      ${fila('Factura a', `${esc(f.nombre_fiscal.value)} · ${esc(f.nif.value)}`)}
      ${fila('Total de la web', eur(c.total))}
      ${fila('Pagas ahora', `<b>${eur(c.senal)}</b>`)}
    </dl>`;
  };

  const irA = (n) => {
    paso = n;
    pista.style.setProperty('--paso', n - 1);
    pasos.forEach((p, i) => { p.toggleAttribute('inert', i !== n - 1); p.classList.toggle('activo', i === n - 1); });
    marcas.forEach((m, i) => { m.classList.toggle('activo', i === n - 1); m.classList.toggle('hecho', i < n - 1); });
    bAtras.hidden = n === 1;
    bSig.hidden = n === 4;
    bConf.hidden = n !== 4;
    if (n === 4) pintaFinal();
    cajaErrores.hidden = true;
    ajustaAltura();
    if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  bSig.addEventListener('click', () => { if (valida(paso)) irA(paso + 1); });
  bAtras.addEventListener('click', () => irA(paso - 1));
  marcas.forEach((m) => m.addEventListener('click', () => { const n = Number(m.dataset.ir); if (n < paso) irA(n); }));
  addEventListener('resize', () => irA(paso));
  irA(1);

  const chispas = (el) => {
    if (reduce) return;
    const r = el.getBoundingClientRect();
    const colores = ['#f5f0eb', '#e0857c', '#f2b84b', '#7fd19a'];
    for (let i = 0; i < 34; i++) {
      const c = document.createElement('span');
      c.className = 'chispa';
      const ang = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 160;
      c.style.left = r.left + r.width / 2 + 'px'; c.style.top = r.top + r.height / 2 + 'px';
      c.style.background = colores[i % colores.length];
      c.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      c.style.setProperty('--dy', Math.sin(ang) * dist - 50 + 'px');
      c.style.setProperty('--dr', Math.random() * 360 + 'deg');
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1100);
    }
  };

  const estado = form.querySelector('[data-estado-pedido]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (paso !== 4) { if (valida(paso)) irA(paso + 1); return; }
    if (!valida(4)) return;
    const c = calcula();
    form.querySelector('[data-campo-resumen]').value = textoResumen(c);
    form.querySelector('[data-campo-senal]').value = eur(c.senal);
    bConf.disabled = true; bConf.classList.add('cargando'); estado.textContent = '';
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
      if (!r.ok) throw new Error(r.status);
      const hecho = document.querySelector('[data-hecho]');
      hecho.querySelector('[data-hecho-nombre]').textContent = form.elements.nombre.value.split(' ')[0];
      hecho.querySelector('[data-hecho-importe]').textContent = 'Señal: ' + eur(c.senal);
      hecho.querySelector('[data-hecho-pedido]').textContent = idPedido;
      const enlace = C.stripe[c.clave];
      if (enlace) {
        const a = hecho.querySelector('[data-pagar]');
        const url = new URL(enlace);
        url.searchParams.set('prefilled_email', form.elements.email.value.trim());
        url.searchParams.set('client_reference_id', idPedido);
        a.href = url.toString(); a.hidden = false; a.removeAttribute('target');
        hecho.querySelector('[data-sin-pago]').hidden = true;
        const aviso = hecho.querySelector('[data-redirige]');
        aviso.hidden = false;
        const SEG = 15;
        let n = SEG;
        const texto = aviso.querySelector('[data-redirige-texto]');
        const barra = aviso.querySelector('.hecho__barra span');
        barra.style.animationDuration = SEG + 's';
        aviso.classList.add('activa');
        const cuenta = setInterval(() => {
          n -= 1; texto.querySelector('b').textContent = n;
          if (n <= 0) { clearInterval(cuenta); location.href = a.href; }
        }, 1000);
        aviso.querySelector('[data-parar]').addEventListener('click', () => {
          clearInterval(cuenta);
          aviso.classList.remove('activa');
          texto.textContent = 'Perfecto, sin prisa. Cuando quieras, pulsa «Pagar la señal con Stripe».';
          aviso.querySelector('[data-parar]').hidden = true;
          a.focus({ preventScroll: true });
        }, { once: true });
      }
      document.querySelector('.contratar__rejilla').classList.add('terminado');
      hecho.hidden = false;
      hecho.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => chispas(hecho.querySelector('.hecho__check')), 350);
    } catch (err) {
      estado.textContent = 'No se ha podido enviar. Prueba otra vez o escríbeme a arnaguti07@gmail.com.';
      bConf.disabled = false;
    } finally {
      bConf.classList.remove('cargando');
    }
  });
})();
