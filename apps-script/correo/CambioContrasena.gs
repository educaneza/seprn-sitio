// ============================================================
// SEPRN · OTDE — Cambio de Contraseña (webform 2026-2027)
// ============================================================
// Reemplaza, para este tipo, el par "Cambio Contr dee" + "Cambio
// Contr aulamexiquense" del sistema viejo — aquí el dominio no se
// pregunta ni se calcula: se lee directo del correo institucional
// que la persona ya tiene, porque la cuenta ya existe.
//
// COLUMNAS DE LA HOJA "Cambio de Contraseña":
//   A Fecha | B Folio | C CCT | D Sector | E Zona | F Escuela
//   G Correo Institucional | H Dominio | I Nombre | J Correo Personal
//   K Teléfono | L Observaciones | M Contraseña asignada
//   N ¿Cuenta lista? | O Usuario enviado | P Fecha de entrega
//   Q Estado general
// ============================================================

const HOJA_CAMBIO = 'Cambio de Contraseña';

function manejarCambioContrasena(datos) {
  cambioValidarCampos(datos);

  const dominio = datos.correoInstitucional.trim().toLowerCase().endsWith('@dee.edu.mx')
    ? 'dee.edu.mx'
    : 'aulamexiquense.mx';

  const hoja = cambioObtenerHoja();
  // Por nombre de columna (ver encabezadosCorreo_ en Config.gs). Fecha, Folio e ID de envío
  // los pone registrarSolicitudSinDuplicar_(); lo que llena Marcos queda en blanco.
  const valores = {
    'CCT': datos.cct.trim().toUpperCase(),
    'Sector': (datos.sector || '').trim(),
    'Zona': (datos.zona || '').toString().trim(),
    'Escuela': (datos.escuela || '').trim(),
    'Correo Institucional': datos.correoInstitucional.trim().toLowerCase(),
    'Dominio': dominio,
    'Nombre': datos.nombre.trim(),
    'Correo Personal': datos.correoPersonal.trim(),
    'Teléfono': datos.telefono.trim(),
    'Observaciones': (datos.observaciones || '').trim()
  };

  // Candado + "ID de envío": un reintento devuelve el mismo folio sin volver a notificar
  // (QA-NOTES #44). Sin ID, se compara todo lo que capturó el solicitante (`valores`).
  const registro = registrarSolicitudSinDuplicar_(hoja, valores, 'Solicitud recibida', cambioGenerarFolio, datos.idEnvio);
  if (registro.duplicado) return respuestaDuplicado_(registro.folio);
  const folio = registro.folio;

  cambioEnviarConfirmacion(folio, datos);
  cambioNotificarEquipo(folio, datos, dominio);

  return textResponse(JSON.stringify({ status: 'ok', folio: folio }));
}

// ── Notificar a Marcos por Telegram y correo (silencioso si falla) — un DM
// personal, no el chat compartido de OTDE que motivó acotar Telegram a solo
// Incidencias el 18 ago 2026 (ver docs/BITACORA.md); decisión de Jorge
// (sep 2026) para reactivarlo en este canal específico. ──
function cambioNotificarEquipo(folio, d, dominio) {
  const resumenMarkdown =
    'Folio: ' + folio + '\n' +
    'Nombre: ' + escapeMarkdown_(d.nombre.trim()) + '\n' +
    'Correo institucional: ' + d.correoInstitucional.trim() + ' (' + dominio + ')\n' +
    'CCT: ' + escapeMarkdown_(d.cct.trim().toUpperCase()) + (d.escuela ? ' — ' + escapeMarkdown_(d.escuela.trim()) : '');

  notificarTelegram('🔑 *Nueva solicitud — Cambio de Contraseña*\n' + resumenMarkdown);

  enviarCorreoConModoPrueba_({
    to: CONFIG.correoResponsable,
    subject: 'Nueva solicitud — Cambio de Contraseña (Folio ' + folio + ')',
    htmlBody:
      '<p style="margin:0 0 8px 0;font-size:14px;">Folio: <strong>' + folio + '</strong></p>' +
      '<p style="margin:0 0 8px 0;font-size:14px;">Nombre: ' + escapeHtml_(d.nombre.trim()) + '</p>' +
      '<p style="margin:0 0 8px 0;font-size:14px;">Correo institucional: ' + escapeHtml_(d.correoInstitucional.trim()) + ' (' + dominio + ')</p>' +
      '<p style="margin:0;font-size:14px;">CCT: ' + escapeHtml_(d.cct.trim().toUpperCase()) + (d.escuela ? ' — ' + escapeHtml_(d.escuela.trim()) : '') + '</p>',
    name: CONFIG.remitente
  });
}

function cambioObtenerHoja() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = ss.getSheetByName(HOJA_CAMBIO);

  if (!hoja) {
    hoja = crearHojaCorreo_(ss, HOJA_CAMBIO, { 'Escuela': 200, 'Nombre': 150 });
  }

  cambioAplicarValidacionEstado(hoja);
  cambioAplicarSemaforoYProteccion_(hoja);

  return hoja;
}

// ── "Planchado" (sep 2026): dropdown suave en ¿Cuenta lista?, semáforo de
// color en Estado general, protección de solo aviso en Fecha/Folio/
// Dominio/Usuario enviado/Fecha de entrega/Estado general. Contraseña
// asignada (la que Marcos llena a mano para disparar el correo) se deja
// libre a propósito. Utilidades compartidas en Config.gs, mismo patrón que
// altaAplicarSemaforoYProteccion_() en Alta.gs. ──
const CAMBIO_COLORES_ESTADO = { 'Solicitud recibida': '#e5e7eb', 'Cuenta entregada': '#d1fae5', 'Atendida por otro medio': '#d1fae5', 'Rechazada': '#fee2e2' };

function cambioAplicarSemaforoYProteccion_(hoja) {
  const col = function (n) { return colCorreo_(hoja, n); };
  aplicarValidacionListaSuave_(hoja, col('¿Cuenta lista?'), ['Sí', 'No']);
  aplicarSemaforoPorValor_(hoja, col('Estado general'), CAMBIO_COLORES_ESTADO);
  ['Fecha', 'Folio', 'Dominio', 'Usuario enviado', 'Fecha de entrega', 'Estado general']
    .forEach(function (n) { protegerColumnaAutomatica_(hoja, col(n)); });
}

// ── Dropdown en "Estado general" (protector, mismo criterio que
// altaAplicarValidacionEstado() en Alta.gs — ver ese comentario). ──
function cambioAplicarValidacionEstado(hoja) {
  const regla = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Solicitud recibida', 'Cuenta entregada', 'Atendida por otro medio', 'Rechazada'], true)
    .setAllowInvalid(false)
    .build();
  hoja.getRange(2, colCorreo_(hoja, 'Estado general'), 1000, 1).setDataValidation(regla);
}

function cambioGenerarFolio(hoja) {
  return siguienteFolioCorreo_(hoja, 'OTDE-CAM-');
}

function cambioValidarCampos(d) {
  const requeridos = ['cct', 'escuela', 'correoInstitucional', 'nombre', 'correoPersonal', 'telefono'];
  for (const campo of requeridos) {
    if (!d[campo] || !String(d[campo]).trim()) {
      throw new Error('Campo requerido: ' + campo);
    }
  }
  const correoInst = d.correoInstitucional.trim().toLowerCase();
  if (!correoInst.endsWith('@dee.edu.mx') && !correoInst.endsWith('@aulamexiquense.mx')) {
    throw new Error('El correo institucional debe terminar en @dee.edu.mx o @aulamexiquense.mx: ' + d.correoInstitucional);
  }
  if (!/^\d{10}$/.test(d.telefono.trim())) {
    throw new Error('Teléfono inválido: ' + d.telefono);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correoPersonal.trim())) {
    throw new Error('Correo personal inválido: ' + d.correoPersonal);
  }
}

function cambioEnviarConfirmacion(folio, d) {
  const asunto = 'Solicitud recibida — Cambio de Contraseña Institucional';
  const html = altaEncabezadoHTML('OTDE — Oficina de Tecnología para el Desarrollo Educativo | Neza') +
    '<p style="margin:0 0 14px 0;font-size:15px;color:#1a1a1a;">Hola, <strong>' + escapeHtml_(d.nombre.trim()) + '</strong>,</p>' +
    '<p style="margin:0 0 20px 0;font-size:15px;color:#333333;line-height:1.7;">Hemos recibido tu solicitud de cambio de contraseña. Resumen:</p>' +
    altaCajaHTML('Folio', folio) +
    altaCajaHTML('Cuenta institucional', escapeHtml_(d.correoInstitucional.trim())) +
    '<p style="margin:0 0 14px 0;font-size:15px;color:#333333;line-height:1.7;">Tu caso está siendo atendido. En cuanto tengamos tu nueva contraseña temporal, te la enviaremos a este mismo correo.</p>' +
    altaBotonSeguimientoHTML() +
    altaAvisoPieHTML() +
    altaFirmaHTML();

  enviarCorreoConModoPrueba_({
    to: d.correoPersonal.trim(),
    subject: asunto,
    htmlBody: html,
    name: CONFIG.remitente,
    replyTo: CONFIG.correoOTDE
  });
}

// ── Revisión al editar la hoja "Cambio de Contraseña" (llamada desde OnEdit.gs) ──
function cambioRevisarEdicion(e) {
  const hoja = e.range.getSheet();
  const headers = hoja.getRange(1, 1, 1, hoja.getLastColumn())
    .getValues()[0].map(h => (h || '').toString().trim());

  const idxPassword = indexOfHeader(headers, 'Contraseña asignada');
  const idxEnviado  = indexOfHeader(headers, 'Usuario enviado');
  const idxFecha    = indexOfHeader(headers, 'Fecha de entrega');
  const idxEstado   = indexOfHeader(headers, 'Estado general');

  if ([idxPassword, idxEnviado, idxFecha, idxEstado].includes(-1)) return;

  const colDisparoAbs = idxPassword + 1;
  const colInicio = e.range.getColumn();
  const colFin = colInicio + e.range.getNumColumns() - 1;
  if (colDisparoAbs < colInicio || colDisparoAbs > colFin) return;

  const filaInicio = e.range.getRow();
  const numFilas = e.range.getNumRows();

  for (let f = filaInicio; f < filaInicio + numFilas; f++) {
    if (f === 1) continue;
    // Atendida por llamada o WhatsApp (Seguimiento.gs): no se manda nada aunque se
    // llenen los datos; para mandarlos, primero regresar a "Solicitud recibida".
    if (segEsOtroMedio_(hoja.getRange(f, idxEstado + 1).getValue())) continue;

    const password = (hoja.getRange(f, idxPassword + 1).getValue() || '').toString().trim();
    const yaEnviado = esAfirmativo(hoja.getRange(f, idxEnviado + 1).getValue());
    if (!password || yaEnviado) continue;

    try {
      cambioEnviarCredenciales(f);
      hoja.getRange(f, idxEnviado + 1).setValue('Sí');
      hoja.getRange(f, idxFecha + 1).setValue(new Date());
      hoja.getRange(f, idxEstado + 1).setValue('Cuenta entregada');
      SpreadsheetApp.flush();
    } catch (err) {
      Logger.log('❌ Error enviando credenciales fila ' + f + ': ' + err.message);
      correoAnotarNoEnviado_(hoja, f, 'vuelve a escribir la contraseña asignada', '', err);
    }
  }
}

function cambioEnviarCredenciales(fila) {
  const hoja = cambioObtenerHoja();
  const headers = hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0]
    .map(h => (h || '').toString().trim());
  const valores = hoja.getRange(fila, 1, 1, hoja.getLastColumn()).getValues()[0];
  const leer = (nombre) => (valores[indexOfHeader(headers, nombre)] || '').toString().trim();

  const nombreCompleto = escapeHtml_(leer('Nombre'));
  const correoPersonal = leer('Correo Personal');
  const correoInstitucional = escapeHtml_(leer('Correo Institucional'));
  const password = leer('Contraseña asignada');

  const asunto = 'Nueva contraseña — Cuenta institucional';
  const linksAcceso =
    '<a href="https://outlook.office.com/" style="display:block;background-color:#9F2241;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;text-align:center;padding:14px 20px;border-radius:6px;margin:0 0 12px 0;">📨 Outlook — Acceso al correo</a>' +
    '<a href="https://m365.cloud.microsoft/" style="display:block;background-color:#7a1a2e;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;text-align:center;padding:14px 20px;border-radius:6px;margin:0 0 12px 0;">🌐 Microsoft 365 — Portal completo</a>';

  const html = altaEncabezadoHTML('OTDE — Oficina de Tecnología para el Desarrollo Educativo | Neza') +
    '<p style="margin:0 0 14px 0;font-size:15px;color:#1a1a1a;">Estimado/a <strong>' + nombreCompleto + '</strong>,</p>' +
    '<p style="margin:0 0 18px 0;font-size:15px;color:#333333;line-height:1.7;">La contraseña de tu cuenta institucional ha sido restablecida:</p>' +
    altaCajaHTML('Usuario', '📧 ' + correoInstitucional) +
    altaCajaHTML('Contraseña temporal', '🔐 ' + password) +
    linksAcceso +
    '<p style="margin:0 0 8px 0;font-size:14px;color:#333333;line-height:1.7;">Al ingresar con la contraseña temporal, Microsoft te pedirá cambiarla inmediatamente.</p>' +
    altaBotonSeguimientoHTML() +
    altaAvisoPieHTML() +
    altaFirmaHTML();

  enviarCorreoConModoPrueba_({
    to: correoPersonal,
    subject: asunto,
    htmlBody: html,
    name: CONFIG.remitente,
    replyTo: CONFIG.correoOTDE
  });
}
