/* Comprobaciones de datos españoles: DNI, NIE, CIF, teléfono y email */
window.Validar = (() => {
  const LETRAS = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const limpia = (v) => (v || '').toUpperCase().replace(/[\s.\-\/]/g, '');

  // DNI: 8 números + letra (el número % 23 da la letra)
  const dni = (v) => {
    const m = limpia(v).match(/^(\d{8})([A-Z])$/);
    return !!m && LETRAS[Number(m[1]) % 23] === m[2];
  };
  // NIE: X/Y/Z + 7 números + letra (X=0, Y=1, Z=2)
  const nie = (v) => {
    const m = limpia(v).match(/^([XYZ])(\d{7})([A-Z])$/);
    if (!m) return false;
    const n = Number('XYZ'.indexOf(m[1]) + m[2]);
    return LETRAS[n % 23] === m[3];
  };
  // CIF: letra + 7 números + dígito o letra de control
  const cif = (v) => {
    const m = limpia(v).match(/^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/);
    if (!m) return false;
    const d = m[2].split('').map(Number);
    let par = 0, impar = 0;
    d.forEach((x, i) => {
      if (i % 2) par += x;
      else { const y = x * 2; impar += Math.floor(y / 10) + (y % 10); }
    });
    const control = (10 - ((par + impar) % 10)) % 10;
    const letra = 'JABCDEFGHI'[control];
    const fin = m[3];
    if ('KPQRSNW'.includes(m[1])) return fin === letra;
    if ('ABEH'.includes(m[1])) return fin === String(control);
    return fin === String(control) || fin === letra;
  };
  // Explica qué falla para mostrar un mensaje claro
  const nif = (v, tipo) => {
    const s = limpia(v);
    if (!s) return { ok: false, msg: 'Necesito el NIF para la factura.' };
    if (tipo === 'Empresa') {
      if (cif(s)) return { ok: true };
      if (/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(s)) return { ok: false, msg: 'El dígito de control del CIF no coincide. Revísalo.' };
      return { ok: false, msg: 'El CIF son una letra, 7 números y un dígito o letra final (ej.: B12345674).' };
    }
    if (dni(s) || nie(s)) return { ok: true };
    if (/^\d{8}[A-Z]$/.test(s) || /^[XYZ]\d{7}[A-Z]$/.test(s)) return { ok: false, msg: 'La letra no coincide con los números. Revisa el DNI o NIE.' };
    if (/^\d{8}$/.test(s)) return { ok: false, msg: 'Falta la letra del final del DNI.' };
    return { ok: false, msg: 'El DNI son 8 números y una letra (el NIE empieza por X, Y o Z).' };
  };
  // Teléfono español: 9 cifras empezando por 6, 7, 8 o 9 (con o sin +34)
  const telefono = (v) => /^(?:\+?34|0034)?[6789]\d{8}$/.test((v || '').replace(/[\s.\-()]/g, ''));
  const email = (v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test((v || '').trim());
  return { dni, nie, cif, nif, telefono, email, limpia };
})();
