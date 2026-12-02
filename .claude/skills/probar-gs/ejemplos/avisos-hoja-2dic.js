// /probar-gs — 2 dic 2026: cuando un correo que dispara una edición de la hoja no sale,
// aparece un aviso emergente (toast) con el folio y cómo reintentar, en Asesorías,
// Mantenimiento, Soporte y Correo. Datos inventados. Correr con
// TZ=America/Mexico_City node .claude/skills/probar-gs/ejemplos/avisos-hoja-2dic.js
'use strict';
const path = require('path');
const { crearEntorno, hoja, esperar } = require('../simulador.js');
const gs = f => path.join(__dirname, '..', '..', '..', '..', 'apps-script', f);
const fallarCorreoSi = re => `(function(){ const orig = MailApp.sendEmail; MailApp.sendEmail = function(o){ if (${re}.test(o.subject)) throw new Error('falla simulada'); return orig(o); }; })()`;
const editar = (hojaJs, colJs, filas, fn) => `(function(){ const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(${hojaJs});
  ${fn}({ range: h.getRange(2, ${colJs}, ${filas}, 1) }); })()`;

// ── 1. Asesorías ──
{
  const A = ['Folio', 'Tipo de Asesoría', 'Nombre', 'Correo', 'CCT', 'Escuela', 'Sector', 'Zona', 'Tipo de solicitante',
    'Estatus', 'Fecha programada de visita', 'Notificación de fecha programada enviada', 'Notificación de cierre enviada'];
  const f = (folio, estatus) => [folio, 'Excel básico', 'P', folio.slice(-4) + '@x.mx', '15DPR9500A', 'E', 'VII', '38', 'escuela', estatus, '05/12/2026', '', ''];
  const env = crearEntorno({ hojas: { Solicitudes: hoja('Solicitudes', [A, f('OTDE-ASE-0951', 'Resuelto'), f('OTDE-ASE-0952', 'Resuelto')],
    { fechas: ['Fecha programada de visita'] }) } });
  env.cargar(gs('asesorias.gs'));
  env.correr(fallarCorreoSi('/0952/'));
  env.correr(editar('HOJA_ASE_SOLICITUDES', "aseCol_(h, 'Fecha programada de visita')", 2, 'aseOnEditProgramacion'));
  esperar(env.toasts.length === 1 && /OTDE-ASE-0952 \(fecha programada\)/.test(env.toasts[0].mensaje) && !/0951/.test(env.toasts[0].mensaje) && env.toasts[0].segundos === -1,
    'ASE fecha: un aviso con 0952, sin 0951, se queda hasta cerrarlo');
  env.correr(editar('HOJA_ASE_SOLICITUDES', "aseCol_(h, 'Estatus')", 2, 'aseOnEditCierre'));
  esperar(env.toasts.length === 2 && /0952 \(cierre\).*borra la celda de Estatus/.test(env.toasts[1].mensaje), 'ASE cierre: aviso con cómo reenviarlo');
  console.log('  ' + env.toasts[1].titulo + ' — ' + env.toasts[1].mensaje);
}
// Sin fallas: ningún aviso.
{
  const A = ['Folio', 'Tipo de Asesoría', 'Nombre', 'Correo', 'CCT', 'Escuela', 'Sector', 'Zona', 'Tipo de solicitante',
    'Estatus', 'Fecha programada de visita', 'Notificación de fecha programada enviada'];
  const env = crearEntorno({ hojas: { Solicitudes: hoja('Solicitudes', [A,
    ['OTDE-ASE-0953', 'Excel básico', 'P', 'a@x.mx', '15DPR9500A', 'E', 'VII', '38', 'escuela', 'Validado', '05/12/2026', '']],
    { fechas: ['Fecha programada de visita'] }) } });
  env.cargar(gs('asesorias.gs'));
  env.correr(editar('HOJA_ASE_SOLICITUDES', "aseCol_(h, 'Fecha programada de visita')", 1, 'aseOnEditProgramacion'));
  esperar(env.toasts.length === 0 && env.correos.length === 1, 'ASE: si el correo sale, no hay aviso');
}

// ── 2. Mantenimiento ──
{
  const S = ['Folio', 'Nombre', 'WhatsApp', 'Correo', 'CCT', 'Escuela', 'Sector', 'Zona', 'Tipo de solicitante', 'Equipos con falla',
    'Estatus', 'Notas de revisión', 'Técnico asignado', 'Fecha programada de visita',
    'Notificación de fecha programada enviada', 'Notificación a técnico enviada', 'Notificación de cierre enviada'];
  const man = (folio, estatus, tecnico) => [folio, 'P', '', folio.slice(-4) + '@x.mx', '15DPR9600A', 'E', 'VII', '38', 'escuela', '3', estatus, '', tecnico, '05/12/2026', '', '', ''];
  const env = crearEntorno({ hojas: {
    Solicitudes: hoja('Solicitudes', [S,
      man('OTDE-MAN-0961', 'Validado', 'Alejandro Morales García'),   // falla el de la escuela
      man('OTDE-MAN-0962', 'Validado', 'Alejandro'),                  // técnico fuera de la lista
      man('OTDE-MAN-0963', 'Validado', 'Marcos Colín Mora')],         // todo sale
      { fechas: ['Fecha programada de visita'] }),
    Contactos_Zona_Sector: hoja('Contactos_Zona_Sector', [['Nivel', 'Sector', 'Zona', 'Nombre', 'Correo']]) } });
  env.cargar(gs('mantenimiento.gs'));
  env.correr(fallarCorreoSi('/ya tiene fecha.*0961/'));
  env.correr(editar('HOJA_MAN_SOLICITUDES', "manCol_(h, 'Fecha programada de visita')", 3, 'manOnEditProgramacion'));
  const m = env.toasts[0] ? env.toasts[0].mensaje : '';
  esperar(env.toasts.length === 1, 'MAN fecha/técnico: un solo aviso por edición');
  esperar(/0961 \(fecha programada, a la escuela\)/.test(m) && /0962 \(técnico\): "Alejandro" no está en la lista.*Alejandro Morales García o Marcos Colín Mora/.test(m) && !/0963/.test(m),
    'MAN fecha/técnico: dice qué falló en cada folio y no menciona el que salió');
  console.log('  ' + m);
}
{
  const S = ['Folio', 'Nombre', 'Correo', 'CCT', 'Escuela', 'Sector', 'Zona', 'Tipo de solicitante', 'Estatus', 'Notas de revisión', 'Notificación de cierre enviada'];
  const env = crearEntorno({ hojas: {
    Solicitudes: hoja('Solicitudes', [S,
      ['OTDE-MAN-0971', 'P', 'a@x.mx', '15DPR9600A', 'E', 'VII', '38', 'escuela', 'Rechazado', 'Sin oficio', '']]),
    Contactos_Zona_Sector: hoja('Contactos_Zona_Sector', [['Nivel', 'Sector', 'Zona', 'Nombre', 'Correo']]) } });
  env.cargar(gs('mantenimiento.gs'));
  env.correr(fallarCorreoSi('/0971/'));
  env.correr(editar('HOJA_MAN_SOLICITUDES', "manCol_(h, 'Estatus')", 1, 'manOnEditCierre'));
  esperar(env.toasts.length === 1 && /0971 \(rechazo\).*vuelve a elegir Rechazado/.test(env.toasts[0].mensaje), 'MAN rechazo: aviso con cómo reenviarlo');
}

// ── 3. Soporte: además, ya no marca "Sí" si el correo falla ──
{
  const P = ['Folio', 'CCT', 'Escuela/Unidad', 'Correo', 'Estatus', 'Notas de revisión', 'Notificación de cierre enviada', 'Fecha de atención'];
  const env = crearEntorno({ hojas: { Solicitudes_Soporte_2026: hoja('Solicitudes_Soporte_2026', [P,
    ['OTDE-SOP-0981', '15DPR9800A', 'E', 'a@x.mx', 'Resuelto', '', '', ''],
    ['OTDE-SOP-0982', '15DPR9800A', 'E', 'b@x.mx', 'Resuelto', '', '', ''],
    ['OTDE-SOP-0983', '15DPR9800A', 'E', '', 'Resuelto', '', '', '']]) } });
  env.cargar(gs('soporte-remoto.gs'));
  env.correr(fallarCorreoSi('/0982/'));
  env.correr(editar('HOJA_SOPORTE', "sopCol_(h, 'Estatus')", 3, 'sopOnEditCierre'));
  const r = Object.fromEntries(env.filas('Solicitudes_Soporte_2026').map(x => [x.Folio.slice(-4), x['Notificación de cierre enviada']]));
  esperar(JSON.stringify(r) === JSON.stringify({ '0981': 'Sí', '0982': '', '0983': 'Sí' }), 'SOP cierre: Sí solo donde salió o no había correo (' + JSON.stringify(r) + ')');
  esperar(env.toasts.length === 1 && /0982 \(cierre\)/.test(env.toasts[0].mensaje) && !/0981|0983/.test(env.toasts[0].mensaje), 'SOP cierre: aviso solo con 0982');
  esperar(env.filas('Solicitudes_Soporte_2026').every(x => x['Fecha de atención'] instanceof Date), 'SOP cierre: la fecha de atención se sigue anotando');
}

// ── 4. Correo: Alta que falla y rechazo sin correo personal ──
{
  const proyecto = require(gs('proyectos-clasp.json')).correo.archivos.map(gs);
  const H = ['Folio', 'Nombre', 'Apellido Paterno', 'Correo Personal', 'Usuario asignado', 'Contraseña asignada', 'Usuario enviado',
    'Fecha de entrega', 'Estado general', 'Motivo de rechazo', 'Rechazo notificado'];
  const env = crearEntorno({ hojas: { Alta: hoja('Alta', [H,
    ['OTDE-ALT-0991', 'Ana', 'Pérez', 'ana@x.mx', 'ana.perez', 'Clave123', '', '', 'Solicitud recibida', '', ''],
    ['OTDE-ALT-0992', 'Luis', 'Gómez', '', '', '', '', '', 'Solicitud recibida', 'Otro', '']]) } });
  env.cargar(...proyecto);
  // El envío de credenciales truena (cuota, correo inválido...).
  env.correr(`altaEnviarCredenciales = function () { throw new Error('falla simulada'); }`);
  env.correr(`(function(){ const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Alta');
    onEditWebform({ range: h.getRange(2, 6, 1, 1) }); })()`);
  esperar(env.toasts.length === 1 && /OTDE-ALT-0991: vuelve a escribir la contraseña asignada/.test(env.toasts[0].mensaje), 'COR alta: aviso con el folio');
  esperar(env.filas('Alta')[0]['Usuario enviado'] === '', 'COR alta: "Usuario enviado" sigue vacío');
  env.correr(`(function(){ const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Alta');
    onEditWebform({ range: h.getRange(3, 10, 1, 1) }); })()`);
  esperar(env.toasts.length === 2 && /OTDE-ALT-0992 \(rechazo\): no tiene correo personal/.test(env.toasts[1].mensaje) && !/0991/.test(env.toasts[1].mensaje),
    'COR rechazo sin correo: aviso propio, sin arrastrar el de la edición anterior');
  console.log('  ' + env.toasts.map(t => t.mensaje).join('\n  '));
}
console.log('\nTodo bien.');
