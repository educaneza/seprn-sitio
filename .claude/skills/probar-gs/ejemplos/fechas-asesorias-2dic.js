// /probar-gs — ROADMAP 45 (2 dic 2026): Asesorías entiende la fecha programada escrita
// como texto, no marca "Sí" si el correo de cierre falló y no cierra dos folios del
// mismo CCT y día con los mismos tickets. Datos inventados. Correr con
// TZ=America/Mexico_City node .claude/skills/probar-gs/ejemplos/fechas-asesorias-2dic.js
'use strict';
const path = require('path');
const { crearEntorno, hoja, esperar } = require('../simulador.js');
const gs = f => path.join(__dirname, '..', '..', '..', '..', 'apps-script', f);

const A = ['Folio', 'Tipo de Asesoría', 'Correo', 'CCT', 'Escuela', 'Sector', 'Zona', 'Tipo de solicitante', 'Estatus',
  'Fecha programada de visita', 'Fecha de realización', 'Asistentes', 'Notificación de cierre enviada'];
const BM = 'Banco de Materiales y Chuka';
const fila = (folio, tipo, cct, estatus, programada, extra) =>
  [folio, tipo, folio.toLowerCase() + '@x.mx', cct, 'Escuela ' + cct, 'VII', '38', 'escuela', estatus, programada]
    .concat(extra || ['', '', '']);

// ── 1. aseFechaProgramadaComoDate_ ──
{
  const env = crearEntorno({});
  env.cargar(gs('asesorias.gs'));
  const f = t => { const d = env.correr('aseFechaProgramadaComoDate_(' + JSON.stringify(t) + ')'); return d ? d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() : null; };
  esperar(f('24 DE NOV 2026') === '2026-11-24', 'fecha: "24 DE NOV 2026"');
  esperar(f('5 de diciembre de 2026') === '2026-12-5', 'fecha: "5 de diciembre de 2026"');
  esperar(f('03/12/26') === '2026-12-3', 'fecha: "03/12/26"');
  esperar(f('1 sétiembre 2026') === '2026-9-1', 'fecha: con acento ("sétiembre")');
  esperar(f('31/02/2026') === null && f('mañana') === null && f('') === null, 'fecha: inválida o vacía → null');
}

// ── 2. agendaVisitas y asesoriasMes ven la fecha en texto ──
{
  const env = crearEntorno({
    hojas: { Solicitudes: hoja('Solicitudes', [A,
      fila('OTDE-ASE-0921', BM, '15DPR9210A', 'Validado', '24 DE NOV 2026'),
      fila('OTDE-ASE-0922', 'Excel básico', '15DPR9220B', 'Validado', '25/11/2026'),
      fila('OTDE-ASE-0923', BM, '15DPR9230C', 'Rechazado', '26 nov 2026'),
      fila('OTDE-ASE-0924', BM, '15DPR9240D', 'Resuelto', '20 de noviembre de 2026', ['', '12', 'Sí']),
      fila('OTDE-ASE-0925', BM, '15DPR9250E', 'Resuelto', '01/10/2026', ['21 nov 2026', '9', 'Sí'])],
      { fechas: ['Fecha programada de visita'] }) },   // solo 0922 queda como fecha real
    props: { PANEL_TOKEN: 'tok' }
  });
  env.cargar(gs('asesorias.gs'));
  const ag = env.doGet({ action: 'agendaVisitas', token: 'tok', desde: '2026-11-01', hasta: '2026-11-30' });
  const folios = ag.items.map(i => i.folio + '@' + i.fecha).join(' ');
  esperar(/0921@2026-11-24/.test(folios) && /0922@2026-11-25/.test(folios), 'agendaVisitas: entran la de texto y la de fecha real (' + folios + ')');
  esperar(!/0923/.test(folios), 'agendaVisitas: la Rechazada no sale');
  const mes = env.doGet({ action: 'asesoriasMes', token: 'tok', mes: '2026-11' });
  const m = Object.fromEntries(mes.items.map(i => [i.folio, i]));
  esperar(m['OTDE-ASE-0924'] && m['OTDE-ASE-0924'].fecha === '2026-11-20' && m['OTDE-ASE-0924'].fechaFuente === 'programada', 'asesoriasMes: programada en texto cuenta (fuente programada)');
  esperar(m['OTDE-ASE-0925'] && m['OTDE-ASE-0925'].fecha === '2026-11-21' && m['OTDE-ASE-0925'].fechaFuente === 'realizacion', 'asesoriasMes: realización en texto gana a la programada');
}

// ── 3. Cierre con tickets: texto, duplicados CCT+día, correo que falla ──
{
  const conteo = { status: 'ok', items: [
    { cct: '15DPR9310A', sesion: '2026-11-26', tickets: 5 },
    { cct: '15DPR9320B', sesion: '2026-11-27', tickets: 7 },
    { cct: '15DPR9330C', sesion: '2026-11-28', tickets: 3 }] };
  const env = crearEntorno({
    hojas: { Solicitudes: hoja('Solicitudes', [A,
      fila('OTDE-ASE-0931', BM, '15DPR9310A', 'Validado', '26 DE NOV 2026'),   // texto → se cierra
      fila('OTDE-ASE-0932', BM, '15DPR9320B', 'Validado', '27/11/2026'),       // duplicado
      fila('OTDE-ASE-0933', BM, '15DPR9320B', 'En atención', '27 nov 2026'),   // duplicado
      fila('OTDE-ASE-0934', BM, '15DPR9330C', 'Validado', '28 nov 2026')],     // correo falla
      { fechas: [] }) },
    props: { PANEL_TOKEN: 'tok', TELEGRAM_BOT_TOKEN: 'b', TELEGRAM_CHAT_ID: 'c' },
    fetch: url => /ticketsPorCct/.test(url) ? conteo : { status: 'error' }
  });
  env.cargar(gs('asesorias.gs'));
  // MailApp truena solo para 0934 (como una cuota agotada o un correo inválido).
  env.correr(`(function(){ const orig = MailApp.sendEmail; MailApp.sendEmail = function(o){ if (/0934/.test(o.subject)) throw new Error('falla simulada'); return orig(o); }; })()`);
  env.correr('aseCerrarConTicketsMenu()');
  const f = Object.fromEntries(env.filas('Solicitudes').map(r => [r.Folio, r]));
  const r1 = f['OTDE-ASE-0931'];
  esperar(r1.Estatus === 'Resuelto' && r1.Asistentes === 5 && r1['Notificación de cierre enviada'] === 'Sí', 'cierre: fecha en texto → Resuelto, Asistentes 5, Sí');
  esperar(r1['Fecha de realización'] instanceof Date && r1['Fecha de realización'].getDate() === 26, 'cierre: Fecha de realización se escribe como fecha, no como el texto');
  esperar(f['OTDE-ASE-0932'].Estatus === 'Validado' && f['OTDE-ASE-0933'].Estatus === 'En atención', 'cierre: dos folios del mismo CCT y día no se tocan');
  const r4 = f['OTDE-ASE-0934'];
  esperar(r4.Estatus === 'Resuelto' && r4['Notificación de cierre enviada'] === '', 'cierre: correo falló → Resuelto pero sin "Sí"');
  esperar(env.correos.length === 1, 'cierre: solo sale el correo de 0931 (' + env.correos.length + ')');
  const tg = env.telegram.map(t => t.text).join('\n');
  esperar(env.telegram.length === 1 && /0932/.test(tg) && /0933/.test(tg) && /correo de cierre no sali/.test(tg), 'Telegram a Nancy: cerradas, aviso fallido y duplicados a mano');
  esperar(/Sin cerrar/.test(env.alertas.join('\n')) && /no sali/.test(env.alertas.join('\n')), 'menú: el cuadro dice los duplicados y el correo fallido');
  console.log('  Telegram:\n' + tg.split('\n').map(l => '    ' + l).join('\n'));
}

// ── 4. onEdit de cierre: solo marca "Sí" si el correo salió ──
{
  const env = crearEntorno({
    hojas: { Solicitudes: hoja('Solicitudes', [A,
      fila('OTDE-ASE-0941', 'Excel básico', '15DPR9410A', 'Resuelto', '01/12/2026'),
      fila('OTDE-ASE-0942', 'Excel básico', '15DPR9420B', 'Resuelto', '01/12/2026')],
      { fechas: ['Fecha programada de visita'] }) },
    props: {}
  });
  env.cargar(gs('asesorias.gs'));
  env.correr(`(function(){ const orig = MailApp.sendEmail; MailApp.sendEmail = function(o){ if (/0942/.test(o.subject)) throw new Error('falla simulada'); return orig(o); }; })()`);
  env.correr(`(function(){ const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_ASE_SOLICITUDES);
    aseOnEditCierre({ range: h.getRange(2, aseCol_(h, 'Estatus'), 2, 1) }); })()`);
  const f = Object.fromEntries(env.filas('Solicitudes').map(r => [r.Folio, r['Notificación de cierre enviada']]));
  esperar(f['OTDE-ASE-0941'] === 'Sí' && f['OTDE-ASE-0942'] === '', 'onEdit: Sí solo donde el correo salió (' + JSON.stringify(f) + ')');
}
console.log('\nTodo bien.');
