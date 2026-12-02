// /probar-gs — ROADMAP 48 (2 dic 2026): los avisos de Asesorías y Mantenimiento solo
// marcan "Sí" si el correo salió (docs/QA-NOTES.md #8/#40). Datos inventados. Correr con
// TZ=America/Mexico_City node .claude/skills/probar-gs/ejemplos/avisos-si-2dic.js
'use strict';
const path = require('path');
const { crearEntorno, hoja, esperar } = require('../simulador.js');
const gs = f => path.join(__dirname, '..', '..', '..', '..', 'apps-script', f);

// MailApp truena para los folios que digan los asuntos (cuota agotada, correo inválido...).
const fallarCorreoSi = re => `(function(){ const orig = MailApp.sendEmail; MailApp.sendEmail = function(o){ if (${re}.test(o.subject)) throw new Error('falla simulada'); return orig(o); }; })()`;

// ── 1. Asesorías: onEdit de fecha programada ──
{
  const A = ['Folio', 'Tipo de Asesoría', 'Nombre', 'Correo', 'CCT', 'Escuela', 'Sector', 'Zona', 'Tipo de solicitante',
    'Estatus', 'Fecha programada de visita', 'Notificación de fecha programada enviada'];
  const f = (folio, correo, aviso) => [folio, 'Excel básico', 'Persona', correo, '15DPR9500A', 'Escuela', 'VII', '38', 'escuela', 'Validado', '05/12/2026', aviso];
  const env = crearEntorno({
    hojas: { Solicitudes: hoja('Solicitudes', [A,
      f('OTDE-ASE-0951', 'a@x.mx', ''),      // sale → Sí
      f('OTDE-ASE-0952', 'b@x.mx', ''),      // falla → vacío
      f('OTDE-ASE-0953', '', ''),            // sin correo → Sí (nada que reintentar)
      f('OTDE-ASE-0954', 'd@x.mx', 'Sí')],   // ya avisada → no se repite
      { fechas: ['Fecha programada de visita'] }) }
  });
  env.cargar(gs('asesorias.gs'));
  env.correr(fallarCorreoSi('/0952/'));
  const editar = () => env.correr(`(function(){ const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_ASE_SOLICITUDES);
    aseOnEditProgramacion({ range: h.getRange(2, aseCol_(h, 'Fecha programada de visita'), 4, 1) }); })()`);
  editar();
  const av = () => Object.fromEntries(env.filas('Solicitudes').map(r => [r.Folio.slice(-4), r['Notificación de fecha programada enviada']]));
  esperar(JSON.stringify(av()) === JSON.stringify({ '0951': 'Sí', '0952': '', '0953': 'Sí', '0954': 'Sí' }), 'ASE fecha: Sí solo donde salió o no había correo (' + JSON.stringify(av()) + ')');
  esperar(env.correos.length === 1 && /0951/.test(env.correos[0].subject), 'ASE fecha: un solo correo (0951)');
}

// Reintento: 0952 quedó pendiente y el correo ya funciona; al volver a editar la fecha
// sale solo el pendiente.
{
  const A = ['Folio', 'Tipo de Asesoría', 'Nombre', 'Correo', 'CCT', 'Escuela', 'Sector', 'Zona', 'Tipo de solicitante',
    'Estatus', 'Fecha programada de visita', 'Notificación de fecha programada enviada'];
  const env = crearEntorno({ hojas: { Solicitudes: hoja('Solicitudes', [A,
    ['OTDE-ASE-0951', 'Excel básico', 'P', 'a@x.mx', '15DPR9500A', 'E', 'VII', '38', 'escuela', 'Validado', '05/12/2026', 'Sí'],
    ['OTDE-ASE-0952', 'Excel básico', 'P', 'b@x.mx', '15DPR9500A', 'E', 'VII', '38', 'escuela', 'Validado', '06/12/2026', '']],
    { fechas: ['Fecha programada de visita'] }) } });
  env.cargar(gs('asesorias.gs'));
  env.correr(`(function(){ const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_ASE_SOLICITUDES);
    aseOnEditProgramacion({ range: h.getRange(2, aseCol_(h, 'Fecha programada de visita'), 2, 1) }); })()`);
  esperar(env.correos.length === 1 && /0952/.test(env.correos[0].subject) && env.filas('Solicitudes')[1]['Notificación de fecha programada enviada'] === 'Sí',
    'ASE fecha: al reintentar sale solo el pendiente y queda en Sí');
}

// ── 2. Mantenimiento: onEdit de fecha programada + técnico ──
const S = ['Folio', 'Nombre', 'WhatsApp', 'Correo', 'CCT', 'Escuela', 'Sector', 'Zona', 'Tipo de solicitante', 'Equipos con falla',
  'Estatus', 'Notas de revisión', 'Técnico asignado', 'Fecha programada de visita',
  'Notificación de fecha programada enviada', 'Notificación a técnico enviada', 'Notificación de cierre enviada'];
const contactos = () => hoja('Contactos_Zona_Sector', [['Nivel', 'Sector', 'Zona', 'Nombre', 'Correo']]);
const man = (folio, correo, estatus, tecnico, extra) =>
  [folio, 'Persona', '', correo, '15DPR9600A', 'Escuela', 'VII', '38', 'escuela', '3 equipos', estatus, '', tecnico, '05/12/2026'].concat(extra || ['', '', '']);
{
  const env = crearEntorno({ hojas: { Solicitudes: hoja('Solicitudes', [S,
    man('OTDE-MAN-0961', 'a@x.mx', 'Validado', 'Alejandro Morales García'),   // los dos salen
    man('OTDE-MAN-0962', 'b@x.mx', 'Validado', 'Alejandro Morales García'),   // falla el de la escuela, sale el del técnico
    man('OTDE-MAN-0963', 'c@x.mx', 'Validado', 'Alejandro'),                  // nombre que no está en MAN_TECNICOS
    man('OTDE-MAN-0964', '', 'Validado', '')],                                // sin correo ni técnico
    { fechas: ['Fecha programada de visita'] }), Contactos_Zona_Sector: contactos() } });
  env.cargar(gs('mantenimiento.gs'));
  // Falla solo el correo a la escuela de 0962 ("ya tiene fecha"), no el del técnico ("Visita asignada").
  env.correr(fallarCorreoSi('/ya tiene fecha.*0962/'));
  env.correr(`(function(){ const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_MAN_SOLICITUDES);
    manOnEditProgramacion({ range: h.getRange(2, manCol_(h, 'Fecha programada de visita'), 4, 1) }); })()`);
  const r = Object.fromEntries(env.filas('Solicitudes').map(x => [x.Folio.slice(-4), [x['Notificación de fecha programada enviada'], x['Notificación a técnico enviada']]]));
  esperar(JSON.stringify(r) === JSON.stringify({ '0961': ['Sí', 'Sí'], '0962': ['', 'Sí'], '0963': ['Sí', ''], '0964': ['Sí', ''] }),
    'MAN fecha/técnico: Sí solo donde salió (' + JSON.stringify(r) + ')');
  esperar(env.correos.length === 4, 'MAN fecha/técnico: 4 correos (0961 ×2, 0962 técnico, 0963 escuela) — salieron ' + env.correos.length);
}

// ── 3. Mantenimiento: onEdit de cierre / rechazo ──
{
  const env = crearEntorno({ hojas: { Solicitudes: hoja('Solicitudes', [S,
    man('OTDE-MAN-0971', 'a@x.mx', 'Resuelto', ''),
    man('OTDE-MAN-0972', 'b@x.mx', 'Resuelto', ''),
    man('OTDE-MAN-0973', 'c@x.mx', 'Rechazado', ''),
    man('OTDE-MAN-0974', 'd@x.mx', 'Rechazado', '')],
    { fechas: ['Fecha programada de visita'] }), Contactos_Zona_Sector: contactos() } });
  env.cargar(gs('mantenimiento.gs'));
  env.correr(fallarCorreoSi('/0972|0974/'));
  env.correr(`(function(){ const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_MAN_SOLICITUDES);
    manOnEditCierre({ range: h.getRange(2, manCol_(h, 'Estatus'), 4, 1) }); })()`);
  const c = Object.fromEntries(env.filas('Solicitudes').map(x => [x.Folio.slice(-4), x['Notificación de cierre enviada']]));
  esperar(JSON.stringify(c) === JSON.stringify({ '0971': 'Sí', '0972': '', '0973': 'Sí', '0974': '' }), 'MAN cierre/rechazo: Sí solo donde salió (' + JSON.stringify(c) + ')');
}

// ── 4. Mantenimiento: menú "Cerrar las que ya tienen reporte" con un correo que falla ──
{
  const R = ['Folio', 'Fecha de atención', '¿Requiere segunda visita?'];
  const env = crearEntorno({
    hojas: {
      Solicitudes: hoja('Solicitudes', [S,
        man('OTDE-MAN-0981', 'a@x.mx', 'En atención', ''),
        man('OTDE-MAN-0982', 'b@x.mx', 'En atención', '')], { fechas: ['Fecha programada de visita'] }),
      'Reportes de visita': hoja('Reportes de visita', [R,
        ['OTDE-MAN-0981', '24/11/2026', 'No'], ['OTDE-MAN-0982', '25/11/2026', 'No']], { fechas: ['Fecha de atención'] }),
      Contactos_Zona_Sector: contactos()
    },
    ui: { alert: 'YES' }
  });
  env.cargar(gs('mantenimiento.gs'));
  env.correr(fallarCorreoSi('/0982/'));
  env.correr('manCerrarConReporte()');
  const f = Object.fromEntries(env.filas('Solicitudes').map(x => [x.Folio.slice(-4), x.Estatus + '/' + x['Notificación de cierre enviada']]));
  esperar(f['0981'] === 'Resuelto/Sí' && f['0982'] === 'Resuelto/', 'MAN menú: las dos Resuelto, "Sí" solo en la que salió (' + JSON.stringify(f) + ')');
  const ultima = env.alertas[env.alertas.length - 1] || '';
  esperar(/no sali.*0982/.test(ultima), 'MAN menú: el cuadro final nombra el folio sin correo');
  console.log('  Cuadro final: ' + String(ultima).replace(/\n+/g, ' · '));
}
console.log('\nTodo bien.');
