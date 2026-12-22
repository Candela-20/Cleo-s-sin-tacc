/**
 * Cleo's: guarda los datos de la página en esta planilla para que se vean
 * desde todos los celulares. Se pega en Extensiones > Apps Script.
 *
 * - La hoja "datos" guarda todo (no la toques a mano).
 * - Las hojas "Pedidos", "Recetas" y "Stock" se actualizan solas para leerlas.
 */
const HOJA_DATOS = 'datos';
const TROZO = 40000; // una celda admite hasta 50.000 caracteres

function doGet() {
  return json_(leer_());
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const actual = leer_();
    if (Number(body.base || 0) !== actual.version) {
      // otro celular guardó antes: devolvemos lo último para combinarlo
      return json_({ ok: false, version: actual.version, data: actual.data, savedAt: actual.savedAt });
    }
    const version = actual.version + 1, savedAt = Date.now();
    escribir_(body.data, version, savedAt);
    try { resumen_(body.data); } catch (err) { console.error(err); }
    return json_({ ok: true, version: version, savedAt: savedAt });
  } finally {
    lock.releaseLock();
  }
}

function leer_() {
  const props = PropertiesService.getScriptProperties();
  const version = Number(props.getProperty('version') || 0);
  const savedAt = Number(props.getProperty('savedAt') || 0);
  const hoja = SpreadsheetApp.getActive().getSheetByName(HOJA_DATOS);
  if (!hoja || !version) return { version: 0, data: null, savedAt: 0 };
  const filas = hoja.getLastRow();
  const texto = filas ? hoja.getRange(1, 1, filas, 1).getValues().map(function (f) { return String(f[0]).slice(1); }).join('') : '';
  return { version: version, data: texto ? JSON.parse(texto) : null, savedAt: savedAt };
}

function escribir_(data, version, savedAt) {
  const libro = SpreadsheetApp.getActive();
  const hoja = libro.getSheetByName(HOJA_DATOS) || libro.insertSheet(HOJA_DATOS);
  const texto = JSON.stringify(data), trozos = [];
  // cada trozo empieza con "~" para que la planilla nunca lo lea como fórmula
  for (let i = 0; i < texto.length; i += TROZO) trozos.push(['~' + texto.slice(i, i + TROZO)]);
  hoja.clearContents();
  if (trozos.length) hoja.getRange(1, 1, trozos.length, 1).setNumberFormat('@').setValues(trozos);
  const props = PropertiesService.getScriptProperties();
  props.setProperty('version', String(version));
  props.setProperty('savedAt', String(savedAt));
}

function hoja_(nombre, encabezado, filas) {
  const libro = SpreadsheetApp.getActive();
  const hoja = libro.getSheetByName(nombre) || libro.insertSheet(nombre);
  hoja.clearContents();
  const todo = [encabezado].concat(filas).map(function (f) {
    return f.map(function (v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; });
  });
  hoja.getRange(1, 1, todo.length, encabezado.length).setValues(todo);
  hoja.getRange(1, 1, 1, encabezado.length).setFontWeight('bold');
  hoja.setFrozenRows(1);
}

function num_(v) {
  if (typeof v === 'number') return v;
  v = String(v || '').replace(/[\s$]/g, '');
  if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');
  const n = parseFloat(v);
  return isFinite(n) ? n : 0;
}

function resumen_(d) {
  if (!d) return;
  const prio = { alta: 'Urgente', normal: 'Normal', baja: 'Puede esperar' };
  const pedidos = (d.pedidos || []).slice().sort(function (a, b) { return String(a.fecha).localeCompare(String(b.fecha)); });
  hoja_('Pedidos', ['Para el', 'Cliente', 'Qué lleva', 'Total', 'Cobrado', 'Estado', 'Sin TACC', 'Prioridad', 'Notas'],
    pedidos.map(function (p) {
      const items = p.items || [];
      const total = items.reduce(function (t, i) { return t + num_(i.cant) * num_(i.precio); }, 0);
      const sinTacc = p.sinTacc || items.some(function (i) { return i.tipo === 'sin' || /sin\s*tacc/i.test(String(i.nombre || '')); });
      return [p.fecha || '', p.cliente || '', items.map(function (i) { return num_(i.cant) + ' × ' + (i.nombre || ''); }).join(', '),
        total, num_(p.cobrado), p.entregado ? 'Entregado' : 'Pendiente', sinTacc ? 'Sí' : '', prio[p.prio] || 'Normal', p.notas || ''];
    }));
  hoja_('Recetas', ['Receta', 'Tipo', 'Gramos que salen', 'Ingredientes', 'Packaging'],
    (d.productos || []).map(function (p) {
      return [p.nombre || '', p.tipo === 'sin' ? 'Sin TACC' : 'Con TACC', num_(p.rindeG) || '',
        (p.items || []).map(function (i) { return (i.nombre || '') + ' ' + (i.usoCant || '') + ' ' + (i.usoUni || ''); }).join(', '),
        (p.pack || []).map(function (k) { return (k.nombre || '') + (k.tam ? ' (' + k.tam + ' g)' : ''); }).join(', ')];
    }));
  hoja_('Stock', ['Qué', 'Tipo', 'Tengo', 'Unidad', 'Avisame con'],
    (d.stock || []).map(function (x) { return [x.nombre || '', x.tipo || '', num_(x.cant), x.uni || '', x.min ? num_(x.min) : '']; }));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
