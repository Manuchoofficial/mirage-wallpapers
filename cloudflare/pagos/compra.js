// Una compra, de principio a fin. Estados:
//   creada → pagada → entregada        lo normal (pagada = PayPal ya cobró y falta que salga el código)
//   creada → revision → pagada         PayPal retuvo el pago para revisarlo
//   creada → rechazada → …             no pasó la tarjeta; puede intentar otra vez
//   (cualquiera) → devuelta            reembolso o contracargo: el código se apaga
//   … → alerta                         el monto no cuadra: no se entrega nada y se revisa a mano
import { DurableObject } from 'cloudflare:workers';
import { pedir } from './paypal.js';

const DIA = 86400000;
/** Quién paga, según PayPal: el correo y el nombre de su cuenta. PayPal los da cuando la persona ya aceptó pagar. */
function quien(orden) {
  const p = orden.payer || (orden.payment_source || {}).paypal || {}, n = p.name || {};
  return { correo: p.email_address || '', nombre: [n.given_name, n.surname].filter(Boolean).join(' ') };
}

export const tapar = (correo) => correo.replace(/^(.)(.*)(@.*)$/, (_, a, b, d) => a + '•'.repeat(Math.min(6, Math.max(2, b.length))) + d);

export class Compra extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.turno = Promise.resolve(); }

  /** Los pasos van uno detrás de otro: la vuelta del cliente y el aviso de PayPal llegan casi juntos. */
  enTurno(f) { const p = this.turno.then(f); this.turno = p.catch(() => {}); return p; }
  leer() { return this.ctx.storage.get('c'); }
  async guardar(c, cambios) { Object.assign(c, cambios); await this.ctx.storage.put('c', c); return c; }

  async iniciar(c) {
    if (await this.leer()) return false;
    await this.guardar({ ...c, estado: 'creada', creada: Date.now(), intentos: 0 }, {});
    await this.ctx.storage.setAlarm(Date.now() + 7 * DIA); // si nunca se paga, se borra
    return true;
  }

  async ver() { return (await this.leer()) || null; }

  /** Cobra si hace falta y entrega. Se puede llamar las veces que sea: nunca cobra ni entrega dos veces. */
  cobrar() {
    return this.enTurno(async () => {
      const c = await this.leer();
      if (!c || ['entregada', 'devuelta', 'alerta'].includes(c.estado)) return c || null;
      if (c.estado === 'pagada') return this.entregar(c);
      let r = c.estado === 'revision' ? null : await pedir(this.env, 'POST', '/v2/checkout/orders/' + c.orden + '/capture', '{}');
      if (!r || r.problema === 'ORDER_ALREADY_CAPTURED') r = await pedir(this.env, 'GET', '/v2/checkout/orders/' + c.orden);
      if (r.problema === 'ORDER_NOT_APPROVED' || r.status === 404) return c;
      if (r.status === 422) { console.error('PayPal no aceptó el pago', c.compra, r.problema); return this.avisar(await this.guardar(c, { estado: 'rechazada' }), 'rechazado', r.problema); } // tarjeta, país o cuenta: no se cobró nada
      if (!r.ok) throw new Error('PayPal no cobró: ' + r.status + ' ' + r.problema);
      return this.anotarPago(c, r.datos);
    });
  }

  async anotarPago(c, orden) {
    const u = (orden.purchase_units || [])[0] || {}, cap = ((u.payments || {}).captures || [])[0];
    if (!cap) return c;
    const q = quien(orden), datos = { captura: cap.id, correo: q.correo || c.correo || '', nombre: q.nombre };
    if (cap.status === 'PENDING') return this.avisar(await this.guardar(c, { ...datos, estado: 'revision' }), 'revision', (cap.status_details || {}).reason);
    if (cap.status === 'REFUNDED') return this.guardar(c, { ...datos, estado: 'devuelta' });
    if (!['COMPLETED', 'PARTIALLY_REFUNDED'].includes(cap.status)) return this.avisar(await this.guardar(c, { ...datos, estado: 'rechazada' }), 'rechazado', (cap.status_details || {}).reason || cap.status);
    if (cap.amount.value !== c.monto || cap.amount.currency_code !== 'USD' || (cap.custom_id || u.custom_id) !== c.compra) {
      console.error('El pago no cuadra', c.compra, cap.id);
      return this.avisar(await this.guardar(c, { ...datos, estado: 'alerta' }), 'alerta', '', cap.amount);
    }
    const neto = cap.seller_receivable_breakdown || {};
    await this.guardar(c, { ...datos, estado: 'pagada', pagada: Date.now(), comision: (neto.paypal_fee || {}).value || null });
    return this.entregar(c);
  }

  /** Un correo al dueño, uno solo por compra y tipo. Va aparte: si falla, la compra sigue igual y solo queda en el registro. */
  async avisar(c, tipo, motivo, pagado) {
    if ((c.avisos || []).includes(tipo)) return c;
    await this.guardar(c, { avisos: [...(c.avisos || []), tipo] });
    const m = pagado || { value: c.monto, currency_code: 'USD' };
    const mandar = async () => {
      // Un rechazo no trae quién es: se le pregunta a PayPal, y no se guarda. Si no contesta, el aviso sale igual, sin el correo
      const q = c.correo ? c : quien((await pedir(this.env, 'GET', '/v2/checkout/orders/' + c.orden).catch(() => ({}))).datos || {});
      return this.pro('avisar', { tx: c.captura || c.orden, tipo, motivo: motivo || '', monto: m.value, moneda: m.currency_code, email: q.correo || '', nombre: q.nombre || '', prueba: this.env.PAYPAL_MODO !== 'real' });
    };
    this.ctx.waitUntil(mandar().catch((e) => console.error('No salió el aviso', tipo, c.compra, String(e))));
    return c;
  }

  /** Le pide el código a mirage-pro. Si no contesta, lo sigue intentando sola: el cliente ya pagó. Si el código salió pero el
   *  correo falló (correo: false), el cliente ya lo ve en la página y aquí se vuelve a pedir hasta que el correo salga. */
  async entregar(c) {
    try {
      const j = await this.pro('entregar', { tx: c.captura, email: c.correo, nombre: c.nombre, monto: c.monto, moneda: 'USD', comision: c.comision, idioma: c.idioma, prueba: this.env.PAYPAL_MODO !== 'real' });
      if (!j.codigo) throw new Error('sin código');
      if (j.correo === false && c.intentos < 24) { // unas 15 horas; después queda la página «¿No te llegó tu código?»
        await this.guardar(c, { estado: 'entregada', codigo: j.codigo, sinCorreo: true, intentos: c.intentos + 1 });
        await this.reintentar(c);
        return c;
      }
      await this.ctx.storage.setAlarm(Date.now() + 30 * DIA); // a los 30 días se borra el código de aquí
      return this.guardar(c, { estado: 'entregada', codigo: j.codigo, sinCorreo: j.correo === false, correo: tapar(c.correo), nombre: null, listo: true });
    } catch (e) {
      console.error('No salió el código', c.compra, String(e));
      await this.guardar(c, { intentos: c.intentos + 1 });
      await this.reintentar(c);
      return c;
    }
  }
  /** Cada vez espera el doble: 4 s, 8 s, 16 s… hasta 1 hora. */
  reintentar(c) { return this.ctx.storage.setAlarm(Date.now() + Math.min(3600000, 4000 * 2 ** Math.min(c.intentos - 1, 10))); }

  devolver(motivo) {
    return this.enTurno(async () => {
      const c = await this.leer();
      if (!c || (c.estado === 'devuelta' && c.apagado)) return c || null;
      await this.guardar(c, { estado: 'devuelta', motivo });
      if (c.pagada) await this.pro('quitar', { tx: c.captura, motivo, prueba: this.env.PAYPAL_MODO !== 'real' }); // si falla, PayPal repite el aviso y se intenta otra vez
      return this.guardar(c, { apagado: true, codigo: null, correo: tapar(c.correo || ''), nombre: null });
    });
  }

  async pro(accion, datos) {
    const r = await this.env.PRO.fetch('https://mirage-pro/interno/paypal/' + accion, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Clave-Interna': this.env.CLAVE_INTERNA || '' }, body: JSON.stringify(datos), signal: AbortSignal.timeout(20000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error('mirage-pro ' + accion + ': ' + r.status);
    return j;
  }

  async alarm() {
    const c = await this.leer();
    if (!c) return;
    if (c.estado === 'pagada') return void (await this.cobrar());
    if (c.estado === 'entregada' && !c.listo) return void (await this.enTurno(async () => { const x = await this.leer(); if (x && x.estado === 'entregada' && !x.listo) await this.entregar(x); }));
    if (c.estado === 'entregada') return void (await this.guardar(c, { codigo: null }));
    if (['creada', 'rechazada'].includes(c.estado)) await this.ctx.storage.deleteAll();
  }
}
