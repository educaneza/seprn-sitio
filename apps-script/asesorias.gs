// ============================================================
// SEPRN · OTDE — Solicitudes de Asesoría (captura en línea)
// Complementa el oficio (que sigue siendo el respaldo oficial),
// mismo patrón que apps-script/mantenimiento.gs.
//
// Contexto del trámite — dos tipos de asesoría, mismo formulario/backend:
//   1) Banco de Materiales y Chuka: tras una visita de mantenimiento (esos
//      recursos ya instalados), el técnico le ofrece al director una
//      asesoría/taller sobre su uso pedagógico. Requiere confirmar que el
//      mantenimiento ya se dio (ver aseValidarCampos).
//   2) Excel básico (ago 2026): solicitud proactiva de personal
//      administrativo (ATP de zona/sector, directores, subdirectores,
//      administrativos) para resolver tareas del día a día en Excel —
//      no requiere mantenimiento previo. El solicitante puede marcar
//      temas sugeridos (columna "Temas de Excel") y/o describir su
//      necesidad en Observaciones.
// En ambos casos, el solicitante elabora su oficio y lo manda a OTDE. Hoy
// ese control se lleva en un Excel simple sin nada automatizado (columnas:
// N.P., Número de Oficio, Sector, Zona, Escuela, CCT, Turno, Fecha de
// recepción, Número de Docentes, Estatus, Fecha de visita, Observaciones)
// — este script solo digitaliza la captura inicial, no sustituye ese
// control ni el oficio.
//
// IMPLEMENTACIÓN:
//   1. Abre o crea el Google Spreadsheet de registros
//   2. Extensiones → Apps Script → pega este código completo
//   3. Llena manualmente la hoja "Contactos_Zona_Sector" (se crea
//      sola con encabezados la primera vez que corra doPost) con
//      el correo de cada Zona y de cada Sector — el solicitante
//      siempre recibe confirmación (su correo ya es obligatorio),
//      Zona y Sector se agregan en copia (CC) si hay fila para
//      cada uno
//   4. Configura las Propiedades del script (ícono de engrane
//      "Configuración del proyecto" → Propiedades del script):
//        TELEGRAM_BOT_TOKEN = token del bot (Propiedades del
//          script son por proyecto — hay que configurarlo aquí
//          aunque sea el mismo bot que en soporte-remoto.gs)
//        TELEGRAM_CHAT_ID   = chat_id del mismo bot
//   5. Implementar → Nueva implementación → Tipo: Aplicación web
//      · Ejecutar como: Yo (tu cuenta)
//      · Quién tiene acceso: Cualquier usuario
//   6. Copia la URL generada y pégala en otde.html en la
//      constante ASESORIAS_APPS_SCRIPT_URL
//
// COLUMNAS DE LA HOJA "Solicitudes":
//   A Fecha | B Folio | C Tipo de Asesoría | D Nombre | E Función | F CCT
//   G Sector | H Zona | I Escuela | J Turno | K Número de Docentes
//   L WhatsApp | M Correo | N Observaciones | O Oficio (link Drive)
//   P Estatus | Q Notas de revisión | R Confirmó Mantenimiento Previo
//   S Notificación de cierre enviada | T Tipo de solicitante
//   U Fecha programada de visita | V Notificación de fecha programada enviada
//   W Temas de Excel (ago 2026 — solo aplica al tipo "Excel básico"; checkboxes
//     de temas sugeridos que marcó el solicitante, separados por "; ". Vacía para
//     Banco de Materiales y Chuka. Agregada al final, mismo criterio de las
//     columnas anteriores, para no correr ninguna columna existente)
//
// COLUMNAS DE LA HOJA "Contactos_Zona_Sector" (Jorge la llena a mano):
//   A Sector | B Zona | C Correo | D Teléfono
// Puede haber una fila de Zona específica y otra de Sector (sin Zona, de
// respaldo) para el mismo Sector — aseBuscarContactosZonaSector() busca
// AMBAS y las notifica en CC, no solo la primera que encuentra.
//
// CORREO — patrón único (apertura y cierre): un solo envío por evento con
// to = solicitante (su correo ya es obligatorio) y cc = contacto(s) de
// Zona/Sector si existen, en vez de avisos sueltos por destinatario.
//
// CIERRE AUTOMÁTICO: al marcar Estatus = "Resuelto" en la hoja "Solicitudes",
// un trigger onEdit instalable (aseOnEditCierre) notifica al solicitante
// (con Zona/Sector en CC). Requiere correr UNA vez
// aseInstalarTriggerCierre() (o el menú "OTDE Asesorías" que crea onOpen())
// después de pegar esta versión — los triggers no se reinstalan solos al
// redesplegar.
//
// PROGRAMACIÓN DE VISITA: al escribir una fecha en la columna "Fecha
// programada de visita" de la hoja "Solicitudes", un segundo trigger onEdit
// instalable, independiente del de cierre (aseOnEditProgramacion), notifica
// al solicitante (con Zona/Sector en CC) que ya hay fecha. Requiere correr
// UNA vez aseInstalarTriggerProgramacion() (o el menú "OTDE Asesorías")
// después de pegar esta versión.
//
// CONSULTA DE FOLIO (Oficina Virtual OTDE): doGet(?action=consulta&folio=..
// &correo=...) devuelve estatus/fecha/notas si el folio y el correo
// coinciden, o {status:'no_encontrado'} en cualquier otro caso.
//
// PANEL OTDE (panel-otde.gs, Sheet aparte): doGet(?action=pendientes&
// token=...) devuelve todas las solicitudes abiertas. Configura el token
// una vez con aseConfigurarTokenPanel('un-secreto-largo') antes de usarlo.
//
// PLANCHADO DE LA HOJA (dropdowns + semáforo + aviso en columnas
// automáticas, sep 2026): corre UNA vez aseConfigurarValidacionYSemaforo()
// (o el menú "OTDE Asesorías" → "Aplicar validación y semáforo") para
// agregar dropdown a Tipo de Asesoría/Turno/Confirmó Mantenimiento Previo/
// Tipo de solicitante, color por Estatus, y un aviso de "columna
// automática" en Fecha/Folio/Oficio/las 2 columnas de Notificación. Es
// idempotente y no toca la validación de Estatus que ya existe. Ver
// docs/manual-bases-tramites.html para la explicación visual de qué
// significa cada color.
// ============================================================

const HOJA_ASE_SOLICITUDES = 'Solicitudes';
const HOJA_ASE_CONTACTOS = 'Contactos_Zona_Sector';
const CARPETA_ASE_OFICIOS = 'Oficios de Asesorías';
const ASE_TAMANO_MAX_BYTES = 8 * 1024 * 1024; // 8MB, margen sobre el límite de 5MB validado en el cliente
// Notificación de "nueva solicitud" por correo, además del Telegram de abajo
// (sep 2026) — Nancy Yarian atiende Asesorías, decisión de Jorge.
const ASE_CORREO_EQUIPO = 'nancy.garcia@dee.edu.mx';

// Orden por bloques, en el orden en que se llena una solicitud (oct 2026). El código lee
// y escribe SIEMPRE por nombre de encabezado (ASE.<Columna> sobre filas de
// aseFilasCanonicas_(), aseCol_() para escribir), nunca por posición: mover o insertar
// columnas en la hoja ya no rompe nada. Para dejar una hoja vieja en este orden, menú
// "OTDE Asesorías → Reordenar columnas de Solicitudes". Una columna nueva va en el
// bloque donde tenga sentido (no tiene que ser al final).
const ENCABEZADOS_ASE_SOLICITUDES = [
  // 1. La solicitud
  'Fecha', 'Folio', 'Tipo de Asesoría', 'Temas de Excel', 'Observaciones', 'Oficio (link Drive)',
  // 2. Quién la pide
  'Nombre', 'Función', 'Tipo de solicitante', 'WhatsApp', 'Correo',
  // 3. Centro de trabajo
  'CCT', 'Escuela', 'Sector', 'Zona', 'Turno', 'Número de Docentes',
  // 4. Mantenimiento previo (solo Banco de Materiales y Chuka; la verificación la anota
  //    aseVerificarMantenimiento_)
  'Confirmó Mantenimiento Previo', 'Folio de mantenimiento indicado', 'Verificación de mantenimiento',
  // 5. Atención (la llena Nancy): Fecha de realización y Asistentes al marcar Resuelto,
  //    para la Bitácora OTDE (?action=asesoriasMes)
  'Estatus', 'Notas de revisión', 'Fecha programada de visita', 'Fecha de realización', 'Asistentes',
  // 6. Automáticas (las llena el sistema)
  'Notificación de fecha programada enviada', 'Notificación de cierre enviada', 'ID de envío'
];
// { 'Encabezado': índice 0-based } dentro de una fila canónica (ver aseFilasCanonicas_).
const ASE = ENCABEZADOS_ASE_SOLICITUDES.reduce(function (m, h, i) { m[h] = i; return m; }, {});
// Ventana del respaldo anti-duplicados para envíos sin idEnvio (páginas viejas en caché):
// misma CCT + correo + tipo de asesoría + observaciones dentro de estos minutos = mismo envío.
const ASE_VENTANA_DUPLICADO_MIN = 10;
const ESTADOS_ASE_VALIDOS = ['Pendiente de validar', 'Validado', 'En atención', 'Resuelto', 'Rechazado'];

// ── Lectura y escritura por nombre de encabezado ──
// { 'Encabezado': índice 0-based } de la fila de encabezados REAL de la hoja.
function aseIndicesReales_(filaEncabezados) {
  const mapa = {};
  filaEncabezados.forEach(function (h, i) {
    const nombre = String(h).trim();
    if (nombre && !(nombre in mapa)) mapa[nombre] = i;
  });
  return mapa;
}

// Fila real → fila canónica (en el orden de ENCABEZADOS_ASE_SOLICITUDES, se lee con
// fila[ASE.<Columna>]). Una columna que no exista en la hoja llega vacía.
function aseACanonica_(filaReal, real) {
  return ENCABEZADOS_ASE_SOLICITUDES.map(function (h) { return h in real ? filaReal[real[h]] : ''; });
}

// Filas de datos (sin encabezado) de Solicitudes, en orden canónico. La fila i
// del arreglo es la fila i + 2 de la hoja.
function aseFilasCanonicas_(hoja) {
  if (!hoja || hoja.getLastRow() < 2) return [];
  const datos = hoja.getDataRange().getValues();
  const real = aseIndicesReales_(datos[0]);
  return datos.slice(1).map(function (r) { return aseACanonica_(r, real); });
}

// Una sola fila de la hoja (número real, 1-based) en orden canónico.
function aseFilaCanonica_(hoja, numFila) {
  const ancho = Math.max(hoja.getLastColumn(), 1);
  const real = aseIndicesReales_(hoja.getRange(1, 1, 1, ancho).getValues()[0]);
  return aseACanonica_(hoja.getRange(numFila, 1, 1, ancho).getValues()[0], real);
}

// Número de columna (1-based) REAL de un encabezado, para escribir en la hoja.
function aseCol_(hoja, nombre) {
  const enc = hoja.getRange(1, 1, 1, Math.max(hoja.getLastColumn(), 1)).getValues()[0]
    .map(function (h) { return String(h).trim(); });
  const i = enc.indexOf(nombre);
  if (i === -1) throw new Error('La hoja ' + hoja.getName() + ' no tiene la columna "' + nombre + '".');
  return i + 1;
}

// ── Modo de prueba: redirige TODOS los correos salientes (Zona/Sector +
// cierre) a un solo correo, para probar el flujo completo sin avisar a
// escuelas/zonas/sectores reales. Actívalo corriendo
// aseActivarModoPrueba('tu@correo.com') una vez desde el editor de Apps
// Script; desactívalo con aseDesactivarModoPrueba(). No requiere redeploy —
// es una Script Property, se lee en cada envío. ──
function aseActivarModoPrueba(correo) {
  PropertiesService.getScriptProperties().setProperty('MODO_PRUEBA_CORREO', correo);
}

function aseDesactivarModoPrueba() {
  PropertiesService.getScriptProperties().deleteProperty('MODO_PRUEBA_CORREO');
}

// ── Token del Panel OTDE: a diferencia de ?action=consulta (que exige ya
// conocer un folio + correo específicos), ?action=pendientes regresa TODAS
// las solicitudes abiertas con nombre/escuela/contacto — sin este token
// cualquiera que viera la URL en el código fuente del sitio podría listar
// esos datos. Configúralo una vez con aseConfigurarTokenPanel('un-secreto-
// largo') desde el editor — el mismo valor debe pegarse en panel-otde.gs. ──
function aseConfigurarTokenPanel(token) {
  PropertiesService.getScriptProperties().setProperty('PANEL_TOKEN', token);
}

// ── Verificación del mantenimiento previo (oct 2026) ──
// Banco de Materiales y Chuka exige que la escuela ya haya recibido mantenimiento con
// esos recursos instalados. Antes solo había una casilla que cualquiera podía marcar;
// ahora, al registrar, se consulta Mantenimiento por CCT (?action=mantenimientoPorCct en
// mantenimiento.gs, mismo PANEL_TOKEN) y el resultado queda en "Verificación de
// mantenimiento". NO bloquea la solicitud: muchas escuelas se atendieron antes de que
// existiera el sistema; "Sin verificar" solo le pide a Nancy revisarla. Configura la URL
// de Mantenimiento una vez con aseConfigurarConexionMantenimiento('https://script.google.com/...').
function aseConfigurarConexionMantenimiento(url) {
  PropertiesService.getScriptProperties().setProperty('MAN_URL', String(url || '').trim());
}

function aseVerificarMantenimiento_(cct, folioDado) {
  try {
    const props = PropertiesService.getScriptProperties();
    const url = props.getProperty('MAN_URL');
    const token = props.getProperty('PANEL_TOKEN');
    if (!url || !token) return 'Sin verificar — falta configurar la conexión con Mantenimiento';
    const resp = UrlFetchApp.fetch(url + '?action=mantenimientoPorCct' +
      '&token=' + encodeURIComponent(token) +
      '&cct=' + encodeURIComponent(String(cct || '').trim().toUpperCase()) +
      (folioDado ? '&folio=' + encodeURIComponent(folioDado) : ''),
      { muteHttpExceptions: true, followRedirects: true });
    const r = JSON.parse(resp.getContentText());
    if (r.status !== 'ok') return 'Sin verificar — no se pudo consultar Mantenimiento';

    const avisoFolio = r.folioDado === 'otra_escuela' ? ' (ojo: el folio ' + folioDado + ' es de otra escuela)'
      : r.folioDado === 'no_existe' ? ' (ojo: el folio ' + folioDado + ' no existe)' : '';
    if (r.atendida && r.fuente === 'historico') return 'Verificado (histórico v8.5)' + avisoFolio;
    if (r.atendida) return 'Verificado (' + r.folio + (r.fecha ? ', solicitado ' + r.fecha : '') + ')' + avisoFolio;
    if (r.enProceso) return 'En proceso — mantenimiento ' + r.enProceso.folio + ' aún sin atender' + avisoFolio;
    return 'Sin verificar — no hay mantenimiento registrado para este CCT' + avisoFolio;
  } catch (err) {
    return 'Sin verificar — no se pudo consultar Mantenimiento';
  }
}

// Color por cómo empieza el texto (el detalle del folio cambia en cada fila).
function aseAplicarSemaforoVerificacion_(hoja) {
  const col = aseCol_(hoja, 'Verificación de mantenimiento');
  const rango = hoja.getRange(2, col, 1000, 1);
  const otras = hoja.getConditionalFormatRules().filter(function (r) {
    return r.getRanges().every(function (rg) { return rg.getColumn() !== col; });
  });
  const reglas = [['Verificado', '#d1fae5'], ['En proceso', '#fef3c7'], ['Sin verificar', '#fed7aa']]
    .map(function (par) {
      return SpreadsheetApp.newConditionalFormatRule().whenTextStartsWith(par[0])
        .setBackground(par[1]).setRanges([rango]).build();
    });
  hoja.setConditionalFormatRules(otras.concat(reglas));
}

// ── Escapa HTML/Markdown de campos capturados por el solicitante antes de
// insertarlos en el cuerpo de un correo o mensaje de Telegram — el endpoint
// es público, así que sin esto cualquiera podría inyectar <a>/<img> en un
// correo con membrete institucional real, o un link falso en Telegram. ──
function aseEscapeHtml_(valor) {
  return String(valor == null ? '' : valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function aseEscapeMarkdown_(valor) {
  return String(valor == null ? '' : valor).replace(/([_*[\]`])/g, '\\$1');
}

function aseEnviarCorreo_(opciones) {
  const correoPrueba = PropertiesService.getScriptProperties().getProperty('MODO_PRUEBA_CORREO');
  if (correoPrueba) {
    const destinoOriginal = [
      opciones.to ? 'Para: ' + opciones.to : '',
      opciones.cc ? 'CC: ' + opciones.cc : '',
      opciones.bcc ? 'CCO: ' + opciones.bcc : ''
    ].filter(Boolean).join(' · ');
    opciones = Object.assign({}, opciones, {
      to: correoPrueba,
      cc: null,
      bcc: null,
      subject: '[PRUEBA] ' + opciones.subject,
      htmlBody: '<div style="background:#fff3cd;border:1px solid #e0a800;border-radius:6px;' +
        'padding:10px 16px;margin-bottom:16px;font-family:Arial,Helvetica,sans-serif;' +
        'font-size:13px;color:#555;"><strong>Modo de prueba activo</strong> — destino real: ' +
        destinoOriginal + '</div>' + (opciones.htmlBody || '')
    });
  }
  MailApp.sendEmail(opciones);
}

// ── doGet: verificación de estado, o consulta de folio (?action=consulta) ──
function doGet(e) {
  const accion = e && e.parameter && e.parameter.action;
  if (accion === 'consulta') {
    return aseConsultarFolio(e.parameter.folio, e.parameter.correo);
  }
  if (accion === 'pendientes') {
    return aseListarPendientes(e.parameter.token);
  }
  if (accion === 'asesoriasMes') {
    return aseListarResueltasMes_(e.parameter.token, e.parameter.mes);
  }
  if (accion === 'oficiosOV') {
    return aseListarOficiosOV_(e.parameter.token, e.parameter.desde);
  }
  if (accion === 'agendaVisitas') {
    return aseAgendaVisitas_(e.parameter.token, e.parameter.desde, e.parameter.hasta);
  }
  return aseTextResponse(JSON.stringify({ status: 'ok', servicio: 'OTDE Solicitudes de Asesoría' }));
}

// ── Solicitudes con oficio para el Control de oficios (?action=oficiosOV) ──
// apps-script/oficios.gs (paso 2B, 8 oct 2026) las jala para registrar solo cada
// oficio que llega por la Oficina Virtual (OTDE lo imprime y lo lleva a Oficialía
// de Partes) y darlo por atendido cuando la solicitud queda Resuelto/Rechazado.
// Mismo PANEL_TOKEN que ?action=pendientes. Solo lectura, columnas por nombre.
// `desde` = "AAAA-MM-DD": solo solicitudes con Fecha a partir de ese día.
function aseListarOficiosOV_(tokenRecibido, desde) {
  const tokenEsperado = PropertiesService.getScriptProperties().getProperty('PANEL_TOKEN');
  if (!tokenEsperado || tokenRecibido !== tokenEsperado) {
    return aseTextResponse(JSON.stringify({ status: 'no_autorizado' }));
  }
  const m = String(desde || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return aseTextResponse(JSON.stringify({ status: 'error', mensaje: 'Parámetro desde no válido (AAAA-MM-DD).' }));
  const limite = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0);

  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_ASE_SOLICITUDES);
  if (!hoja || hoja.getLastRow() < 2) return aseTextResponse(JSON.stringify({ status: 'ok', tramite: 'Asesorías', items: [] }));
  const datos = hoja.getDataRange().getValues();
  const idx = {};
  datos[0].forEach(function (h, i) { idx[String(h).trim()] = i; });
  const v = function (r, h) { return idx[h] === undefined ? '' : r[idx[h]]; };
  const items = datos.slice(1)
    .filter(function (r) { return v(r, 'Folio') && v(r, 'Fecha') instanceof Date && v(r, 'Fecha') >= limite; })
    .map(function (r) {
      return {
        folio: String(v(r, 'Folio')),
        fecha: Utilities.formatDate(v(r, 'Fecha'), 'America/Mexico_City', 'yyyy-MM-dd'),
        nombre: String(v(r, 'Nombre')), funcion: String(v(r, 'Función')),
        cct: String(v(r, 'CCT')), escuela: String(v(r, 'Escuela')),
        sector: String(v(r, 'Sector')), zona: String(v(r, 'Zona')),
        tipoSolicitante: String(v(r, 'Tipo de solicitante')),
        detalle: String(v(r, 'Tipo de Asesoría')),
        oficio: String(v(r, 'Oficio (link Drive)')),
        estatus: String(v(r, 'Estatus') || 'Pendiente de validar').trim(),
        notas: String(v(r, 'Notas de revisión'))
      };
    });
  return aseTextResponse(JSON.stringify({ status: 'ok', tramite: 'Asesorías', items: items }));
}

// ── Visitas programadas para el resumen diario (?action=agendaVisitas, 20 oct 2026) ──
// apps-script/oficios.gs las cruza por CCT + fecha contra los oficios de comisión
// para no avisar dos veces la misma salida. Solicitudes con "Fecha programada de
// visita" entre `desde` y `hasta` (AAAA-MM-DD, ambos incluidos), menos las
// Rechazadas. Mismo PANEL_TOKEN que ?action=oficiosOV. Solo lectura.
function aseAgendaVisitas_(tokenRecibido, desde, hasta) {
  const tokenEsperado = PropertiesService.getScriptProperties().getProperty('PANEL_TOKEN');
  if (!tokenEsperado || tokenRecibido !== tokenEsperado) {
    return aseTextResponse(JSON.stringify({ status: 'no_autorizado' }));
  }
  const formato = /^\d{4}-\d{2}-\d{2}$/;
  if (!formato.test(String(desde)) || !formato.test(String(hasta))) {
    return aseTextResponse(JSON.stringify({ status: 'error', mensaje: 'Parámetros desde/hasta no válidos (AAAA-MM-DD).' }));
  }
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_ASE_SOLICITUDES);
  if (!hoja || hoja.getLastRow() < 2) return aseTextResponse(JSON.stringify({ status: 'ok', tramite: 'Asesorías', items: [] }));
  const datos = hoja.getDataRange().getValues();
  const idx = {};
  datos[0].forEach(function (h, i) { idx[String(h).trim()] = i; });
  const v = function (r, h) { return idx[h] === undefined ? '' : r[idx[h]]; };
  const items = [];
  datos.slice(1).forEach(function (r) {
    const programada = aseFechaProgramadaComoDate_(v(r, 'Fecha programada de visita'));
    if (!v(r, 'Folio') || !programada) return;
    if (String(v(r, 'Estatus')).trim() === 'Rechazado') return;
    const fecha = Utilities.formatDate(programada, 'America/Mexico_City', 'yyyy-MM-dd');
    if (fecha < desde || fecha > hasta) return;
    items.push({
      folio: String(v(r, 'Folio')), fecha: fecha,
      cct: String(v(r, 'CCT')).trim().toUpperCase(), escuela: String(v(r, 'Escuela')),
      sector: String(v(r, 'Sector')).trim(), zona: String(v(r, 'Zona')).trim(),
      detalle: 'Asesoría ' + String(v(r, 'Tipo de Asesoría')), responsable: ''
    });
  });
  return aseTextResponse(JSON.stringify({ status: 'ok', tramite: 'Asesorías', items: items }));
}

// ── Fecha de la hoja como Date (2 dic 2026, ROADMAP 45) ──
// Copia de manFechaProgramadaComoDate_() de mantenimiento.gs: en Mantenimiento la
// fecha programada escrita como texto ("24 DE NOV 2026") hizo que agendaVisitas
// no viera ninguna visita (docs/QA-NOTES.md #64). Aquí una fecha en texto sacaba
// la asesoría del resumen de Oficios, de la Bitácora y del cierre con tickets.
// Acepta Date, texto "día mes año" en español (mes abreviado o completo, con o
// sin "de") y dd/mm/aaaa. Devuelve null si no se entiende. Mediodía para que el
// cambio de zona horaria no la mueva de día. Se usa también para "Fecha de
// realización". Constantes dentro de la función (CLAUDE.md: ReferenceError).
function aseFechaProgramadaComoDate_(valor) {
  if (valor instanceof Date) return isNaN(valor.getTime()) ? null : valor;
  const meses = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, set: 8, oct: 9, nov: 10, dic: 11 };
  const texto = String(valor || '').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  if (!texto) return null;
  let d, m, a;
  let p = texto.match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{2,4})$/);
  if (p) {
    d = +p[1]; m = +p[2] - 1; a = +p[3];
  } else {
    p = texto.match(/^(\d{1,2})\s*(?:de\s+)?([a-z]+)\.?\s*(?:de\s+|del\s+)?(\d{2,4})$/);
    if (!p || !(p[2].slice(0, 3) in meses)) return null;
    d = +p[1]; m = meses[p[2].slice(0, 3)]; a = +p[3];
  }
  if (a < 100) a += 2000;
  const fecha = new Date(a, m, d, 12, 0, 0);
  if (fecha.getFullYear() !== a || fecha.getMonth() !== m || fecha.getDate() !== d) return null;
  return fecha;
}

// ── Lista de solicitudes abiertas para el Panel OTDE (?action=pendientes) ──
// "Abierta" = Estatus distinto de Resuelto/Rechazado (o vacío). Requiere el
// mismo token configurado con aseConfigurarTokenPanel() — ver esa función arriba.
function aseListarPendientes(tokenRecibido) {
  const tokenEsperado = PropertiesService.getScriptProperties().getProperty('PANEL_TOKEN');
  if (!tokenEsperado || tokenRecibido !== tokenEsperado) {
    return aseTextResponse(JSON.stringify({ status: 'no_autorizado' }));
  }

  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_ASE_SOLICITUDES);
  if (!hoja) return aseTextResponse(JSON.stringify({ status: 'ok', tramite: 'Asesorías', items: [] }));

  const items = aseFilasCanonicas_(hoja)
    .filter(function (r) { return r[ASE['Folio']]; }) // folio no vacío
    .filter(function (r) {
      const estatus = String(r[ASE['Estatus']] || '').trim();
      return estatus !== 'Resuelto' && estatus !== 'Rechazado';
    })
    .map(function (r) {
      const fecha = r[ASE['Fecha']];
      const programada = r[ASE['Fecha programada de visita']];
      return {
        folio: r[ASE['Folio']],
        fecha: fecha instanceof Date ? fecha.toISOString() : String(fecha),
        nombre: r[ASE['Nombre']],
        escuela: r[ASE['Escuela']],
        sector: r[ASE['Sector']],
        zona: r[ASE['Zona']],
        estatus: String(r[ASE['Estatus']] || 'Pendiente de validar').trim(),
        notas: r[ASE['Notas de revisión']] || '',
        fechaProgramada: programada instanceof Date ? programada.toISOString() : (programada || '')
      };
    });

  return aseTextResponse(JSON.stringify({ status: 'ok', tramite: 'Asesorías', items: items }));
}

// ── Asesorías resueltas de un mes para la Bitácora OTDE (?action=asesoriasMes) ──
// La bitácora (apps-script/bitacora.gs) las jala para crear sus actividades de
// META 23 / N.P. 8 (META 25 antes del 29 sep 2026). Mismo PANEL_TOKEN que ?action=pendientes, solo lectura. La
// fecha es "Fecha de realización"; si Nancy no la llenó, "Fecha programada de
// visita" (fechaFuente lo dice, para que la bitácora avise).
function aseListarResueltasMes_(tokenRecibido, mes) {
  const tokenEsperado = PropertiesService.getScriptProperties().getProperty('PANEL_TOKEN');
  if (!tokenEsperado || tokenRecibido !== tokenEsperado) {
    return aseTextResponse(JSON.stringify({ status: 'no_autorizado' }));
  }
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(mes || ''))) {
    return aseTextResponse(JSON.stringify({ status: 'error', mensaje: 'Mes no válido (AAAA-MM).' }));
  }
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_ASE_SOLICITUDES);
  if (!hoja) return aseTextResponse(JSON.stringify({ status: 'ok', items: [] }));

  const tz = 'America/Mexico_City';
  const txt = function (v) { return String(v == null ? '' : v).trim(); };
  const items = [];
  aseFilasCanonicas_(hoja).forEach(function (r) {
    if (!txt(r[ASE['Folio']]) || txt(r[ASE['Estatus']]) !== 'Resuelto') return;
    const realizada = aseFechaProgramadaComoDate_(r[ASE['Fecha de realización']]);
    const programada = aseFechaProgramadaComoDate_(r[ASE['Fecha programada de visita']]);
    const fecha = realizada || programada;
    if (!fecha || Utilities.formatDate(fecha, tz, 'yyyy-MM') !== mes) return;
    items.push({
      folio: txt(r[ASE['Folio']]).toUpperCase(),
      fecha: Utilities.formatDate(fecha, tz, 'yyyy-MM-dd'),
      fechaFuente: realizada ? 'realizacion' : 'programada',
      tipoAsesoria: txt(r[ASE['Tipo de Asesoría']]),
      cct: txt(r[ASE['CCT']]),
      sector: txt(r[ASE['Sector']]),
      zona: txt(r[ASE['Zona']]),
      escuela: txt(r[ASE['Escuela']]),
      turno: txt(r[ASE['Turno']]),
      tipoSolicitante: txt(r[ASE['Tipo de solicitante']]),
      numeroSolicitado: txt(r[ASE['Número de Docentes']]),
      asistentes: txt(r[ASE['Asistentes']]),
      temasExcel: txt(r[ASE['Temas de Excel']])
    });
  });
  return aseTextResponse(JSON.stringify({ status: 'ok', items: items }));
}

// ── Consulta de estatus por folio + correo (Oficina Virtual OTDE) ──
// Mismo diseño que manConsultarFolio() en mantenimiento.gs: lectura directa,
// sin pasar por aseObtenerHojaSolicitudes() (esa función escribe), y mismo
// mensaje genérico si el folio no existe o el correo no coincide.
function aseConsultarFolio(folioBuscado, correoBuscado) {
  const noEncontrado = function () {
    return aseTextResponse(JSON.stringify({ status: 'no_encontrado' }));
  };
  if (!folioBuscado || !correoBuscado) return noEncontrado();

  const folio = String(folioBuscado).trim().toUpperCase();
  const correo = String(correoBuscado).trim().toLowerCase();

  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_ASE_SOLICITUDES);
  if (!hoja) return noEncontrado();

  const fila = aseFilasCanonicas_(hoja).find(r => String(r[ASE['Folio']]).trim().toUpperCase() === folio);
  if (!fila || String(fila[ASE['Correo']]).trim().toLowerCase() !== correo) return noEncontrado();

  const fecha = fila[ASE['Fecha']];
  const programada = fila[ASE['Fecha programada de visita']];
  return aseTextResponse(JSON.stringify({
    status: 'ok',
    folio: fila[ASE['Folio']],
    fecha: fecha instanceof Date ? fecha.toISOString() : String(fecha),
    estatus: fila[ASE['Estatus']],
    notas: fila[ASE['Notas de revisión']] || '',
    fechaProgramada: programada instanceof Date ? programada.toISOString() : (programada || '')
  }));
}

// ── doPost: recibe solicitud de asesoría ──
function doPost(e) {
  try {
    const datos = JSON.parse(e.postData.contents);
    aseValidarCampos(datos);

    // Antes del candado: la consulta a Mantenimiento tarda un par de segundos.
    datos.folioMantenimiento = String(datos.folioMantenimiento || '').trim().toUpperCase();
    datos.verificacionMantenimiento = datos.tipoAsesoria.trim() === 'Banco de Materiales y Chuka'
      ? aseVerificarMantenimiento_(datos.cct, datos.folioMantenimiento) : '';

    // LockService + "ID de envío" generado en el navegador: si la confirmación se pierde
    // en el camino (el servidor sí guardó) y la persona vuelve a presionar Enviar, el
    // reintento devuelve el mismo folio en vez de crear otro (QA-NOTES #44, mismo
    // patrón que mantenimiento.gs). El chequeo va antes de subir el oficio para no dejar
    // copias en Drive.
    const lock = LockService.getScriptLock();
    try {
      lock.waitLock(20000);
    } catch (errLock) {
      return aseTextResponse(JSON.stringify({ status: 'error', mensaje: 'El sistema está ocupado, intenta de nuevo en unos segundos.' }));
    }

    let folio, oficioUrl;
    try {
      const hoja = aseObtenerHojaSolicitudes();
      const folioPrevio = aseBuscarEnvioPrevio_(hoja, datos);
      if (folioPrevio) {
        return aseTextResponse(JSON.stringify({ status: 'ok', folio: folioPrevio, duplicado: true }));
      }

      oficioUrl = aseSubirOficio(datos);
      folio = aseGenerarFolio(hoja);
      aseAgregarSolicitud_(hoja, datos, folio, oficioUrl);
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }

    // Notificaciones fuera del candado — no bloquean a otro envío mientras salen.
    aseNotificarTelegram(folio, datos, oficioUrl);
    aseNotificarEquipoPorCorreo(folio, datos, oficioUrl);
    aseNotificarSolicitudRecibida(folio, datos);

    return aseTextResponse(JSON.stringify({ status: 'ok', folio: folio }));

  } catch (err) {
    return aseTextResponse(JSON.stringify({ status: 'error', mensaje: err.message }));
  }
}

// ── Busca si este envío ya se registró: primero por ID de envío (lo manda
// asesorias.html desde sep 2026); si no viene, por CCT + correo + tipo de asesoría +
// observaciones dentro de ASE_VENTANA_DUPLICADO_MIN minutos. Devuelve el folio o null. ──
function aseBuscarEnvioPrevio_(hoja, datos) {
  const filas = aseFilasCanonicas_(hoja);
  if (!filas.length) return null;
  const iFolio = ASE['Folio'];
  const iId = ASE['ID de envío'];
  const idEnvio = String(datos.idEnvio || '').trim();

  if (idEnvio) {
    const previa = filas.find(r => String(r[iId] || '') === idEnvio);
    if (previa) return String(previa[iFolio]);
  }

  const iFecha = ASE['Fecha'];
  const iTipo = ASE['Tipo de Asesoría'];
  const iCct = ASE['CCT'];
  const iCorreo = ASE['Correo'];
  const iObs = ASE['Observaciones'];
  const tipo = String(datos.tipoAsesoria || '').trim();
  const cct = String(datos.cct || '').trim().toUpperCase();
  const correo = String(datos.correo || '').trim().toLowerCase();
  const obs = String(datos.observaciones || '').trim();
  const limite = Date.now() - ASE_VENTANA_DUPLICADO_MIN * 60 * 1000;

  for (let i = filas.length - 1; i >= 0; i--) {
    const r = filas[i];
    const fecha = r[iFecha] instanceof Date ? r[iFecha].getTime() : 0;
    if (fecha < limite) continue;
    if (String(r[iTipo]).trim() === tipo &&
        String(r[iCct]).trim().toUpperCase() === cct &&
        String(r[iCorreo]).trim().toLowerCase() === correo &&
        String(r[iObs]).trim() === obs) {
      return String(r[iFolio]);
    }
  }
  return null;
}

// ── Agrega la fila de una solicitud nueva (llamar dentro del candado) ──
// La fila se arma por nombre de encabezado y se acomoda en el orden REAL de la hoja:
// funciona igual antes y después de "Reordenar columnas", y deja en blanco cualquier
// columna que el equipo haya agregado a mano. Lo que no se nombra aquí (Notas de
// revisión, fechas, Asistentes, notificaciones) queda en blanco para Nancy o el sistema.
function aseAgregarSolicitud_(hoja, datos, folio, oficioUrl) {
  const valores = {
    'Fecha': new Date(),
    'Folio': folio,
    'Tipo de Asesoría': datos.tipoAsesoria.trim(),
    'Temas de Excel': (datos.temasExcel || '').trim(),
    'Observaciones': (datos.observaciones || '').trim(),
    'Oficio (link Drive)': oficioUrl,
    'Nombre': datos.nombre.trim(),
    'Función': datos.funcion.trim(),
    'Tipo de solicitante': (datos.tipoCct || '').trim(),
    'WhatsApp': datos.whatsapp.trim(),
    'Correo': (datos.correo || '').trim(),
    'CCT': datos.cct.trim().toUpperCase(),
    'Escuela': (datos.escuela || '').trim(),
    'Sector': (datos.sector || '').trim(),
    'Zona': (datos.zona || '').toString().trim(),
    'Turno': datos.turno.trim(),
    'Número de Docentes': datos.numDocentes.toString().trim(),
    'Confirmó Mantenimiento Previo': datos.tipoAsesoria.trim() === 'Banco de Materiales y Chuka'
      ? (datos.confirmaMantenimiento ? 'Sí' : 'No') : 'N/A',
    'Folio de mantenimiento indicado': datos.folioMantenimiento || '',
    'Verificación de mantenimiento': datos.verificacionMantenimiento || '',
    'Estatus': 'Pendiente de validar',
    'ID de envío': String(datos.idEnvio || '').trim()
  };
  const encabezados = hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0];
  hoja.appendRow(encabezados.map(function (h) {
    const nombre = String(h).trim();
    return nombre in valores ? valores[nombre] : '';
  }));
}

// ── Obtener o crear la hoja de solicitudes ──
function aseObtenerHojaSolicitudes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = ss.getSheetByName(HOJA_ASE_SOLICITUDES);

  if (!hoja) {
    hoja = ss.insertSheet(HOJA_ASE_SOLICITUDES);
    hoja.appendRow(ENCABEZADOS_ASE_SOLICITUDES);
    const header = hoja.getRange(1, 1, 1, ENCABEZADOS_ASE_SOLICITUDES.length);
    header.setFontWeight('bold')
          .setBackground('#56212f')
          .setFontColor('#F9F8F5');
    hoja.setFrozenRows(1);
    [['Nombre', 180], ['Escuela', 200], ['Observaciones', 260], ['Oficio (link Drive)', 220]]
      .forEach(function (p) { hoja.setColumnWidth(ASE[p[0]] + 1, p[1]); });
  } else {
    // Hoja ya existente: se agrega AL FINAL, por nombre, cualquier encabezado que le
    // falte, sin mover nada. Para dejarla en el orden por bloques está el menú
    // "Reordenar columnas de Solicitudes".
    const colsActuales = Math.max(hoja.getLastColumn(), 1);
    const reales = aseIndicesReales_(hoja.getRange(1, 1, 1, colsActuales).getValues()[0]);
    const faltantes = ENCABEZADOS_ASE_SOLICITUDES.filter(function (h) { return !(h in reales); });
    if (faltantes.length) {
      hoja.getRange(1, hoja.getLastColumn() + 1, 1, faltantes.length)
        .setValues([faltantes])
        .setFontWeight('bold').setBackground('#56212f').setFontColor('#F9F8F5');
    }
  }

  aseAplicarValidacionEstatus(hoja);
  aseAsegurarHojaContactos(ss);

  return hoja;
}

// ── Dropdown de valores válidos en la columna Estatus (idempotente) ──
function aseAplicarValidacionEstatus(hoja) {
  const regla = SpreadsheetApp.newDataValidation()
    .requireValueInList(ESTADOS_ASE_VALIDOS, true)
    .setAllowInvalid(false)
    .build();
  hoja.getRange(2, aseCol_(hoja, 'Estatus'), 1000, 1).setDataValidation(regla);
}

// ── "Planchado" de la hoja: dropdowns adicionales + semáforo por color +
// aviso en columnas 100% automáticas. Corre UNA vez desde el editor (o el
// menú "OTDE Asesorías" → "Aplicar validación y semáforo") — es
// idempotente, se puede repetir sin riesgo. No toca la validación de
// Estatus ni ningún trigger onEdit. Mismo patrón que
// manConfigurarValidacionYSemaforo() en mantenimiento.gs. ──
const ASE_TIPOS_ASESORIA_VALIDOS = ['Banco de Materiales y Chuka', 'Excel básico'];
const ASE_TURNOS_VALIDOS = ['Matutino', 'Vespertino', 'Tiempo Completo', 'Discontinuo', 'No aplica (oficina)'];
const ASE_CONFIRMO_MANTENIMIENTO_VALIDOS = ['Sí', 'No', 'N/A'];
const ASE_TIPOS_SOLICITANTE_VALIDOS = ['escuela', 'supervision', 'jefatura', 'subdireccion'];
// Columnas que llena solo el sistema: llevan aviso de "columna automática".
const ASE_COLUMNAS_AUTOMATICAS = ['Fecha', 'Folio', 'Oficio (link Drive)', 'Verificación de mantenimiento',
  'Notificación de fecha programada enviada', 'Notificación de cierre enviada', 'ID de envío'];

function aseConfigurarValidacionYSemaforo() {
  aseConfigurarValidacionYSemaforo_();
  try { SpreadsheetApp.getUi().alert('Validación y semáforo aplicados en Solicitudes.'); } catch (err) {}
}

function aseConfigurarValidacionYSemaforo_() {
  // aseObtenerHojaSolicitudes() también completa encabezados faltantes.
  const solicitudes = aseObtenerHojaSolicitudes();
  if (!solicitudes) return;
  const col = function (nombre) { return aseCol_(solicitudes, nombre); };
  // Con aviso, sin bloquear: doble clic abre el calendario. El texto que ya
  // hubiera lo entiende aseFechaProgramadaComoDate_() (ROADMAP 45).
  solicitudes.getRange(2, col('Fecha programada de visita'), 1000, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(true)
      .setHelpText('Fecha de la asesoría: doble clic para elegirla en el calendario (o escríbela como 24/11/2026).').build());
  solicitudes.getRange(2, col('Fecha de realización'), 1000, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(true)
      .setHelpText('Día en que se dio la asesoría. Llénala al marcar Resuelto.').build());
  solicitudes.getRange(2, col('Asistentes'), 1000, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireNumberGreaterThanOrEqualTo(0).setAllowInvalid(true)
      .setHelpText('Personas que asistieron (según la lista de asistencia).').build());
  aseAplicarValidacionListaSuave_(solicitudes, col('Tipo de Asesoría'), ASE_TIPOS_ASESORIA_VALIDOS);
  aseAplicarValidacionListaSuave_(solicitudes, col('Turno'), ASE_TURNOS_VALIDOS);
  aseAplicarValidacionListaSuave_(solicitudes, col('Confirmó Mantenimiento Previo'), ASE_CONFIRMO_MANTENIMIENTO_VALIDOS);
  aseAplicarValidacionListaSuave_(solicitudes, col('Tipo de solicitante'), ASE_TIPOS_SOLICITANTE_VALIDOS);
  aseAplicarSemaforoPorValor_(solicitudes, col('Estatus'), ESTADOS_ASE_VALIDOS, ASE_COLORES_ESTATUS);
  aseAplicarSemaforoVerificacion_(solicitudes);
  ASE_COLUMNAS_AUTOMATICAS.forEach(function (nombre) { aseProtegerColumnaAutomatica_(solicitudes, col(nombre)); });
}

// Dropdown "suave": marca con triángulo de aviso un valor fuera de lista en
// vez de bloquear el guardado — a diferencia de Estatus, estas columnas no
// alimentan ningún trigger, así que no vale la pena arriesgar que alguien
// no pueda anotar una excepción real.
function aseAplicarValidacionListaSuave_(hoja, columna, valores) {
  const regla = SpreadsheetApp.newDataValidation().requireValueInList(valores, true).setAllowInvalid(true).build();
  hoja.getRange(2, columna, 1000, 1).setDataValidation(regla);
}

const ASE_COLORES_ESTATUS = {
  'Pendiente de validar': '#e5e7eb',
  'Validado': '#dbeafe',
  'En atención': '#fef3c7',
  'Resuelto': '#d1fae5',
  'Rechazado': '#fee2e2'
};

// Colorea el fondo de una celda según su valor exacto — quita cualquier
// regla previa de ESTA columna antes de reescribirla, para poder correr la
// función varias veces sin acumular reglas duplicadas.
function aseAplicarSemaforoPorValor_(hoja, columna, valores, colores) {
  const rango = hoja.getRange(2, columna, 1000, 1);
  const reglasSinEstaColumna = hoja.getConditionalFormatRules().filter(function (r) {
    return r.getRanges().every(function (rg) { return rg.getColumn() !== columna; });
  });
  const reglasNuevas = valores
    .filter(function (valor) { return colores[valor]; })
    .map(function (valor) {
      return SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo(valor)
        .setBackground(colores[valor])
        .setRanges([rango])
        .build();
    });
  hoja.setConditionalFormatRules(reglasSinEstaColumna.concat(reglasNuevas));
}

// Protección "solo aviso": no bloquea a nadie (todos los editores del Sheet
// pueden seguir guardando), solo muestra una advertencia antes de
// sobreescribir una celda que el sistema llena solo.
function aseProtegerColumnaAutomatica_(hoja, columna) {
  const yaProtegida = hoja.getProtections(SpreadsheetApp.ProtectionType.RANGE).some(function (p) {
    const r = p.getRange();
    return r.getColumn() === columna && r.getRow() === 2;
  });
  if (yaProtegida) return;
  hoja.getRange(2, columna, 1000, 1).protect()
    .setWarningOnly(true)
    .setDescription('Columna automática — se llena sola, evita editarla a mano.');
}

// ── Crear la hoja de contactos vacía si no existe (Jorge la llena a mano) ──
function aseAsegurarHojaContactos(ss) {
  let hoja = ss.getSheetByName(HOJA_ASE_CONTACTOS);
  if (!hoja) {
    hoja = ss.insertSheet(HOJA_ASE_CONTACTOS);
    hoja.appendRow(['Sector', 'Zona', 'Correo', 'Teléfono']);
    const header = hoja.getRange(1, 1, 1, 4);
    header.setFontWeight('bold')
          .setBackground('#977e5b')
          .setFontColor('#F9F8F5');
    hoja.setFrozenRows(1);
    hoja.setColumnWidth(3, 240);
  }
}

// ── Generar folio único ──
function aseGenerarFolio(hoja) {
  const prefix = 'OTDE-ASE-';
  const maxNum = aseFilasCanonicas_(hoja)
    .map(row => String(row[ASE['Folio']]))
    .filter(f => f.startsWith(prefix))
    .map(f => parseInt(f.replace(prefix, ''), 10) || 0)
    .reduce((a, b) => Math.max(a, b), 0);
  return prefix + String(maxNum + 1).padStart(4, '0');
}

// ── Validar campos requeridos ──
function aseValidarCampos(d) {
  const requeridos = ['tipoAsesoria', 'nombre', 'cct', 'escuela', 'turno', 'funcion', 'numDocentes', 'whatsapp', 'correo'];
  for (const campo of requeridos) {
    if (d[campo] === undefined || d[campo] === null || !String(d[campo]).trim()) {
      throw new Error('Campo requerido: ' + campo);
    }
  }
  if (d.tipoAsesoria.trim() === 'Banco de Materiales y Chuka' && !d.confirmaMantenimiento) {
    throw new Error('Debes confirmar que el Aula de Medios ya recibió mantenimiento con Banco de Materiales y Chuka instalados.');
  }
  if (!/^\d{10}$/.test(d.whatsapp.trim())) {
    throw new Error('WhatsApp inválido: ' + d.whatsapp);
  }
  if (!/^\d+$/.test(String(d.numDocentes).trim()) || parseInt(d.numDocentes, 10) < 1 || parseInt(d.numDocentes, 10) > 200) {
    throw new Error('Número de personas inválido: ' + d.numDocentes);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.correo).trim())) {
    throw new Error('Correo inválido: ' + d.correo);
  }
  if (!d.oficioBase64 || !d.oficioNombre) {
    throw new Error('Falta adjuntar el oficio.');
  }
}

// ── Subir el oficio adjunto a Drive, devuelve el URL para verlo ──
function aseSubirOficio(d) {
  const bytes = Utilities.base64Decode(d.oficioBase64);
  if (bytes.length > ASE_TAMANO_MAX_BYTES) {
    throw new Error('El oficio adjunto es demasiado grande (máximo 8MB).');
  }

  const mimeType = d.oficioTipo || 'application/octet-stream';
  const nombreLimpio = (d.cct || 'SIN-CCT').trim().toUpperCase() + ' — ' + d.oficioNombre;
  const blob = Utilities.newBlob(bytes, mimeType, nombreLimpio);

  const carpeta = aseObtenerCarpetaOficios();
  const archivo = carpeta.createFile(blob);
  archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return archivo.getUrl();
}

// ── Obtener o crear la carpeta de Drive para los oficios ──
function aseObtenerCarpetaOficios() {
  const carpetas = DriveApp.getFoldersByName(CARPETA_ASE_OFICIOS);
  if (carpetas.hasNext()) return carpetas.next();
  return DriveApp.createFolder(CARPETA_ASE_OFICIOS);
}

// ── Buscar los contactos de Zona y de Sector en la hoja de contactos —
// pueden ser dos filas distintas (Zona específica + Sector de respaldo sin
// Zona) y ambas jefaturas quieren enterarse, así que se devuelven las que
// existan (0, 1 o 2), sin quedarse en la primera coincidencia. ──
function aseBuscarContactosZonaSector(sector, zona) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = ss.getSheetByName(HOJA_ASE_CONTACTOS);
  if (!hoja) return [];

  const datos = hoja.getDataRange().getValues();
  const sectorNorm = String(sector || '').trim().toUpperCase();
  const zonaNorm = String(zona || '').trim();

  let contactoZona = null;
  let contactoSector = null;

  for (let i = 1; i < datos.length; i++) {
    const filaSector = String(datos[i][0] || '').trim().toUpperCase();
    const filaZona = String(datos[i][1] || '').trim();
    const correo = String(datos[i][2] || '').trim();
    if (!correo) continue;

    if (!contactoZona && filaZona && zonaNorm && filaZona === zonaNorm) {
      contactoZona = { correo: correo, telefono: String(datos[i][3] || '').trim(), nivel: 'zona' };
    }
    if (!contactoSector && !filaZona && filaSector && sectorNorm && filaSector === sectorNorm) {
      contactoSector = { correo: correo, telefono: String(datos[i][3] || '').trim(), nivel: 'sector' };
    }
  }

  const vistos = new Set();
  return [contactoZona, contactoSector].filter(Boolean).filter(c => {
    const key = c.correo.toLowerCase();
    if (vistos.has(key)) return false;
    vistos.add(key);
    return true;
  });
}

// ── Filtra los contactos de Zona/Sector según quién solicita, para no
// avisarle a alguien de su propio nivel o de un nivel inferior: escuela (o
// tipo vacío/desconocido — solicitudes previas a esta columna, se tratan
// como escuela) → Zona + Sector; supervisión (solicita la propia Zona) →
// solo Sector; jefatura o subdirección (solicita el propio Sector o SEPRN)
// → nadie, no hay a quién notificar arriba. ──
function aseFiltrarContactosPorTipo(contactos, tipoSolicitante) {
  if (tipoSolicitante === 'supervision') return contactos.filter(c => c.nivel === 'sector');
  if (tipoSolicitante === 'jefatura' || tipoSolicitante === 'subdireccion') return [];
  return contactos;
}

// ── Notificar por Telegram a OTDE (no interrumpe el registro si falla) ──
function aseNotificarTelegram(folio, d, oficioUrl) {
  try {
    const props = PropertiesService.getScriptProperties();
    const token  = props.getProperty('TELEGRAM_BOT_TOKEN');
    const chatId = props.getProperty('TELEGRAM_CHAT_ID');
    if (!token || !chatId) return;

    const mensaje =
      '🎓 *Nueva solicitud de Asesoría*\n' +
      'Folio: ' + folio + '\n' +
      'Tipo: ' + aseEscapeMarkdown_(d.tipoAsesoria.trim()) + '\n' +
      'Nombre: ' + aseEscapeMarkdown_(d.nombre.trim()) + ' (' + aseEscapeMarkdown_(d.funcion.trim()) + ')\n' +
      'CCT: ' + aseEscapeMarkdown_(d.cct.trim().toUpperCase()) + (d.escuela ? ' — ' + aseEscapeMarkdown_(d.escuela.trim()) : '') + '\n' +
      (d.sector ? 'Sector ' + aseEscapeMarkdown_(d.sector) + (d.zona ? ' · Zona ' + aseEscapeMarkdown_(d.zona) : '') + '\n' : '') +
      'Turno: ' + aseEscapeMarkdown_(d.turno.trim()) + '\n' +
      'Número de personas: ' + d.numDocentes + '\n' +
      'WhatsApp: ' + d.whatsapp.trim() + '\n' +
      (d.temasExcel ? 'Temas de Excel: ' + aseEscapeMarkdown_(d.temasExcel.trim()) + '\n' : '') +
      (d.observaciones ? 'Observaciones: ' + aseEscapeMarkdown_(d.observaciones.trim()) + '\n' : '') +
      (d.verificacionMantenimiento ? 'Mantenimiento previo: ' + aseEscapeMarkdown_(d.verificacionMantenimiento) + '\n' : '') +
      'Oficio: ' + aseEscapeMarkdown_(oficioUrl);

    UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'post',
      payload: {
        chat_id: chatId,
        text: mensaje,
        parse_mode: 'Markdown'
      },
      muteHttpExceptions: true
    });
  } catch (err) {
    // Silencioso: la solicitud ya quedó registrada en Sheets aunque falle la notificación
  }
}

// ── Correo a Nancy, además del Telegram de arriba (sep 2026) ──
function aseNotificarEquipoPorCorreo(folio, d, oficioUrl) {
  try {
    aseEnviarCorreo_({
      to: ASE_CORREO_EQUIPO,
      subject: 'Nueva solicitud de Asesoría (Folio ' + folio + ')',
      htmlBody:
        '<p style="margin:0 0 8px 0;font-size:14px;">Folio: <strong>' + folio + '</strong></p>' +
        '<p style="margin:0 0 8px 0;font-size:14px;">Tipo: ' + aseEscapeHtml_(d.tipoAsesoria.trim()) + '</p>' +
        '<p style="margin:0 0 8px 0;font-size:14px;">Nombre: ' + aseEscapeHtml_(d.nombre.trim()) + ' (' + aseEscapeHtml_(d.funcion.trim()) + ')</p>' +
        '<p style="margin:0 0 8px 0;font-size:14px;">CCT: ' + aseEscapeHtml_(d.cct.trim().toUpperCase()) + (d.escuela ? ' — ' + aseEscapeHtml_(d.escuela.trim()) : '') + '</p>' +
        '<p style="margin:0 0 8px 0;font-size:14px;">Número de personas: ' + d.numDocentes + '</p>' +
        (d.verificacionMantenimiento ? '<p style="margin:0 0 8px 0;font-size:14px;">Mantenimiento previo: <strong>' + aseEscapeHtml_(d.verificacionMantenimiento) + '</strong></p>' : '') +
        '<p style="margin:0;font-size:14px;">Oficio: <a href="' + oficioUrl + '">' + oficioUrl + '</a></p>',
      name: 'OTDE | Oficina de Tecnología para el Desarrollo Educativo',
      replyTo: 'otde.nezahualcoyotl@dee.edu.mx'
    });
  } catch (err) {
    // Silencioso: la solicitud ya quedó registrada en Sheets aunque falle la notificación
  }
}

// ── Confirma al solicitante que su solicitud quedó registrada, con Zona y
// Sector en copia (CC) si hay contacto(s) registrados — un solo correo por
// solicitud en vez de avisos sueltos por destinatario. ──
// ── Plantilla institucional compartida por los correos de este archivo —
// mismo lenguaje visual (header, caja de resumen, firma, redes sociales)
// que ya usa en producción Correos-institucionales (repo aparte), adoptado
// aquí letra por letra. Ver mantenimiento.gs para el mismo patrón — cada
// .gs mantiene su propia copia, no hay import entre proyectos. ──
const ASE_CORREO_CSS =
  'body{margin:0;padding:0;background-color:#f4f1ee;font-family:Arial,Helvetica,sans-serif;}' +
  '.wrapper{width:100%;background-color:#f4f1ee;padding:20px 0;}' +
  '.card{max-width:560px;width:100%;margin:0 auto;background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,0.10);}' +
  '.header{background-color:#9F2241;padding:24px 24px 20px 24px;}' +
  '.header-sub{font-size:10px;color:#d6a87e;letter-spacing:2px;text-transform:uppercase;font-weight:bold;margin:0 0 6px 0;}' +
  '.header-title{font-size:17px;color:#ffffff;font-weight:bold;margin:0;}' +
  '.header-line{margin-top:14px;height:3px;background-color:#977e5b;border-radius:2px;width:50px;}' +
  '.body{padding:26px 24px 18px 24px;}' +
  '.btn{display:inline-block;background-color:#9F2241;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;text-align:center;padding:12px 22px;border-radius:6px;margin:8px 0 6px 0;}' +
  '.aviso{background-color:#fff8f0;border:1px solid #e8ddd4;border-radius:4px;padding:12px 14px;margin-top:8px;}' +
  '.footer-firma{padding:0 24px 26px 24px;border-top:1px solid #e0d8d0;margin-top:16px;padding-top:18px;}' +
  '.pie{background-color:#9F2241;padding:10px 24px;text-align:center;}' +
  '.pie p{margin:0;font-size:10px;color:#d6a87e;letter-spacing:1px;}' +
  '@media only screen and (max-width:480px){' +
  '.header{padding:20px 18px 16px 18px;}.header-title{font-size:15px;}' +
  '.body{padding:22px 18px 16px 18px;}.footer-firma{padding:0 18px 22px 18px;}}';

function aseCorreoFirma_() {
  return '<div class="footer-firma">' +
    '<p style="margin:0 0 2px 0;font-size:14px;font-weight:bold;color:#9F2241;">Mtro. Jorge Alberto Bonilla Torres</p>' +
    '<p style="margin:0 0 2px 0;font-size:12px;color:#555555;">Jefe de la Oficina de Tecnología para el Desarrollo Educativo | <strong>OTDE</strong></p>' +
    '<p style="margin:0 0 14px 0;font-size:12px;color:#666666;">Subdirección de Educación Primaria en la Región de Nezahualcóyotl | SEPRN</p>' +
    '<p style="margin:0 0 4px 0;font-size:12px;color:#555555;">📞 55 3300 2400 Ext. 9065</p>' +
    '<p style="margin:0 0 4px 0;font-size:12px;color:#555555;">📍 Av. Texcoco 116, Col. Juárez Pantitlán, Nezahualcóyotl C.P. 57460</p>' +
    '<p style="margin:0 0 14px 0;font-size:12px;color:#555555;">✉️ <a href="mailto:otde.nezahualcoyotl@dee.edu.mx" style="color:#9F2241;text-decoration:none;">otde.nezahualcoyotl@dee.edu.mx</a></p>' +
    '<p style="margin:0;font-size:12px;line-height:2.1;">' +
    '<a href="https://educaneza.github.io/seprn-sitio/index.html" style="color:#977e5b;text-decoration:none;font-weight:bold;">🌐 Sitio Web</a>&nbsp;&nbsp;|&nbsp;&nbsp;' +
    '<a href="https://www.facebook.com/SubNeza" style="color:#977e5b;text-decoration:none;font-weight:bold;">📘 Facebook</a>&nbsp;&nbsp;|&nbsp;&nbsp;' +
    '<a href="https://www.youtube.com/@subneza" style="color:#977e5b;text-decoration:none;font-weight:bold;">▶️ YouTube</a>&nbsp;&nbsp;|&nbsp;&nbsp;' +
    '<a href="https://whatsapp.com/channel/0029VbBDCG572WTz3WCjRS11" style="color:#977e5b;text-decoration:none;font-weight:bold;">💬 WhatsApp</a>' +
    '</p></div>';
}

function aseCorreoHtml_(opts) {
  const filasHtml = (opts.filas || []).map(f =>
    '<p style="margin:0 0 8px 0;font-size:13.5px;color:#333333;line-height:1.6;">' +
    f.icono + ' <strong>' + f.etiqueta + ':</strong> ' + f.valor + '</p>'
  ).join('');

  const caja = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9f6f3;border-left:4px solid ' +
    (opts.colorCaja || '#9F2241') + ';border-radius:4px;margin-bottom:14px;">' +
    '<tr><td style="padding:15px 17px;">' + filasHtml + '</td></tr></table>';

  // style inline además de class="btn": varios clientes de correo (Outlook,
  // Gmail, Apple Mail) ignoran el color del <style> del <head> y aplican su
  // propio azul/morado de link por default — el inline sí sobrevive.
  const cta = opts.ctaHref
    ? '<a href="' + opts.ctaHref + '" class="btn" style="display:inline-block;background-color:#9F2241;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;text-align:center;padding:12px 22px;border-radius:6px;">' + (opts.ctaTexto || 'Consultar estatus de tu solicitud') + ' &rarr;</a>'
    : '';

  const aviso = '<div class="aviso"><p style="margin:0;font-size:12px;color:#7a6a5a;line-height:1.6;">⚠️ ' +
    (opts.avisoTexto || 'Este correo no se monitorea — para dudas o seguimiento escríbenos a <a href="mailto:otde.nezahualcoyotl@dee.edu.mx" style="color:#9F2241;">otde.nezahualcoyotl@dee.edu.mx</a>.') +
    '</p></div>';

  return '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><style>' + ASE_CORREO_CSS + '</style></head>' +
    '<body><div class="wrapper"><div class="card">' +
    '<div class="header">' +
    '<p class="header-sub">Oficina de Tecnología para el Desarrollo Educativo | OTDE</p>' +
    '<p class="header-title">' + opts.titulo + '</p>' +
    '<div class="header-line"></div></div>' +
    '<div class="body">' + (opts.introHtml || '') + caja + cta + aviso + '</div>' +
    aseCorreoFirma_() +
    '<div class="pie"><p>SEPRN © 2026 — Gobierno del Estado de México</p></div>' +
    '</div></div></body></html>';
}

const ASE_CTA_SEGUIMIENTO = 'https://educaneza.github.io/seprn-sitio/oficina-virtual.html#buscar-folio';

function aseNotificarSolicitudRecibida(folio, d) {
  try {
    const contactos = aseFiltrarContactosPorTipo(
      aseBuscarContactosZonaSector(d.sector, d.zona), (d.tipoCct || '').trim());
    const cc = contactos.map(c => c.correo).join(',');
    const asunto = 'Solicitud de asesoría recibida — Folio ' + folio;
    const html = aseCorreoHtml_({
      titulo: 'Solicitud de asesoría recibida',
      introHtml:
        '<p style="margin:0 0 16px 0;font-size:15px;color:#333333;line-height:1.7;">Hola, <strong>' + aseEscapeHtml_(d.nombre.trim()) + '</strong>,</p>' +
        '<p style="margin:0 0 16px 0;font-size:15px;color:#333333;line-height:1.7;">Se registró tu solicitud de asesoría. OTDE la está atendiendo directamente — te avisaremos por este medio en cuanto se resuelva.</p>',
      filas: [
        { icono: '🎫', etiqueta: 'Folio', valor: folio },
        { icono: '📋', etiqueta: 'Tipo', valor: aseEscapeHtml_(d.tipoAsesoria.trim()) },
        { icono: '🏫', etiqueta: 'Escuela / CCT', valor: aseEscapeHtml_(d.escuela || '') + ' — ' + aseEscapeHtml_(d.cct.trim().toUpperCase()) },
        { icono: '👤', etiqueta: 'Solicita', valor: aseEscapeHtml_(d.nombre.trim()) + ' (' + aseEscapeHtml_(d.funcion.trim()) + ')' },
        { icono: '👥', etiqueta: 'Número de personas', valor: d.numDocentes }
      ],
      ctaHref: ASE_CTA_SEGUIMIENTO,
      ctaTexto: 'Consultar estatus de tu solicitud'
    });

    const opciones = {
      to: (d.correo || '').trim(),
      subject: asunto,
      htmlBody: html,
      name: 'OTDE | Oficina de Tecnología para el Desarrollo Educativo',
      replyTo: 'otde.nezahualcoyotl@dee.edu.mx'
    };
    if (cc) opciones.cc = cc;
    aseEnviarCorreo_(opciones);
  } catch (err) {
    // Silencioso: la solicitud ya quedó registrada aunque falle este aviso
  }
}

// ── onEdit instalable: dispara al marcar Estatus = "Resuelto" ──
// No se llama "onEdit" a propósito: así solo corre vía el trigger instalable
// (aseInstalarTriggerCierre), nunca como trigger simple sin autorización
// para MailApp.
function aseOnEditCierre(e) {
  try {
    if (!e || !e.range) return;
    const hoja = e.range.getSheet();
    if (hoja.getName() !== HOJA_ASE_SOLICITUDES) return;

    const colEstatus = aseCol_(hoja, 'Estatus');
    const colNotificacion = aseCol_(hoja, 'Notificación de cierre enviada');
    const colInicio = e.range.getColumn();
    const colFin = e.range.getLastColumn();
    if (colEstatus < colInicio || colEstatus > colFin) return;

    const filaInicio = Math.max(e.range.getRow(), 2);
    const filaFin = e.range.getRow() + e.range.getNumRows() - 1;

    const fallas = [];
    for (let fila = filaInicio; fila <= filaFin; fila++) {
      const estatus = String(hoja.getRange(fila, colEstatus).getValue()).trim();
      if (estatus !== 'Resuelto') continue;

      const yaNotificado = String(hoja.getRange(fila, colNotificacion).getValue()).trim();
      if (yaNotificado === 'Sí') continue;

      // Solo si el correo salió: vacío = el aviso quedó pendiente (docs/QA-NOTES.md #8/#40).
      const datos = aseFilaCanonica_(hoja, fila);
      if (aseNotificarCierre(datos)) hoja.getRange(fila, colNotificacion).setValue('Sí');
      else fallas.push(datos[ASE['Folio']] + ' (cierre): para reenviarlo, borra la celda de Estatus y vuelve a elegir Resuelto');
    }
    aseAvisarCorreoNoEnviado_(fallas);
  } catch (err) {
    // Silencioso: un fallo aquí no debe romper la edición del Sheet
  }
}

// ── Avisa que el ticket se resolvió: un solo correo (to = solicitante,
// cc = Zona/Sector si hay contacto(s) registrados) en vez de 2 avisos
// sueltos como antes. ──
// `fila` en orden canónico (aseFilaCanonica_).
function aseNotificarCierre(fila) {
  try {
    const folio = fila[ASE['Folio']];
    const tipo = fila[ASE['Tipo de Asesoría']];
    const nombre = fila[ASE['Nombre']];
    const cct = fila[ASE['CCT']];
    const sector = fila[ASE['Sector']];
    const zona = fila[ASE['Zona']];
    const escuela = fila[ASE['Escuela']];
    const correo = String(fila[ASE['Correo']] || '').trim();
    const notas = fila[ASE['Notas de revisión']];
    const tipoSolicitante = String(fila[ASE['Tipo de solicitante']] || '').trim();

    // Sin correo no hay a quién avisar: cuenta como atendido (nada que reintentar).
    if (!correo) return true;

    const contactos = aseFiltrarContactosPorTipo(
      aseBuscarContactosZonaSector(sector, zona), tipoSolicitante);
    const cc = contactos.map(c => c.correo).join(',');
    const asunto = 'Tu solicitud de asesoría fue resuelta — ' + folio;
    const filas = [
      { icono: '🎫', etiqueta: 'Folio', valor: folio },
      { icono: '📋', etiqueta: 'Tipo', valor: aseEscapeHtml_(tipo) },
      { icono: '🏫', etiqueta: 'Escuela / CCT', valor: aseEscapeHtml_(escuela || '') + ' — ' + aseEscapeHtml_(cct) },
      { icono: '👤', etiqueta: 'Solicitó', valor: aseEscapeHtml_(nombre) }
    ];
    if (notas) filas.push({ icono: '📝', etiqueta: 'Notas', valor: aseEscapeHtml_(notas) });

    const html = aseCorreoHtml_({
      titulo: 'Solicitud de asesoría resuelta',
      introHtml: '<p style="margin:0 0 16px 0;font-size:15px;color:#333333;line-height:1.7;">Tu solicitud de asesoría fue marcada como resuelta por OTDE.</p>',
      filas: filas,
      ctaHref: ASE_CTA_SEGUIMIENTO,
      ctaTexto: 'Ver el detalle de tu solicitud'
    });

    const opciones = {
      to: correo,
      subject: asunto,
      htmlBody: html,
      name: 'OTDE | Oficina de Tecnología para el Desarrollo Educativo',
      replyTo: 'otde.nezahualcoyotl@dee.edu.mx'
    };
    if (cc) opciones.cc = cc;
    aseEnviarCorreo_(opciones);
    return true;
  } catch (err) {
    // El Sheet ya quedó actualizado; false = quien llama no marca "Sí" y el aviso queda pendiente.
    console.error('aseNotificarCierre: ' + err.message);
    return false;
  }
}

// ── onEdit instalable: dispara al capturar/editar "Fecha programada de
// visita" — segundo trigger onEdit independiente del de cierre, mismo
// esqueleto que aseOnEditCierre. No se llama "onEdit" por la misma razón:
// solo debe correr vía aseInstalarTriggerProgramacion(). ──
function aseOnEditProgramacion(e) {
  try {
    if (!e || !e.range) return;
    const hoja = e.range.getSheet();
    if (hoja.getName() !== HOJA_ASE_SOLICITUDES) return;

    const colFecha = aseCol_(hoja, 'Fecha programada de visita');
    const colNotificacion = aseCol_(hoja, 'Notificación de fecha programada enviada');
    const colInicio = e.range.getColumn();
    const colFin = e.range.getLastColumn();
    if (colFecha < colInicio || colFecha > colFin) return;

    const filaInicio = Math.max(e.range.getRow(), 2);
    const filaFin = e.range.getRow() + e.range.getNumRows() - 1;

    const fallas = [];
    for (let fila = filaInicio; fila <= filaFin; fila++) {
      const fechaProgramada = hoja.getRange(fila, colFecha).getValue();
      if (!fechaProgramada) continue;

      const yaNotificado = String(hoja.getRange(fila, colNotificacion).getValue()).trim();
      if (yaNotificado === 'Sí') continue;

      // Solo si el correo salió: vacío = el aviso quedó pendiente (docs/QA-NOTES.md #8/#40).
      const datos = aseFilaCanonica_(hoja, fila);
      if (aseNotificarFechaProgramada(datos)) hoja.getRange(fila, colNotificacion).setValue('Sí');
      else fallas.push(datos[ASE['Folio']] + ' (fecha programada): para reenviarlo, vuelve a escribir la fecha');
    }
    aseAvisarCorreoNoEnviado_(fallas);
  } catch (err) {
    // Silencioso: un fallo aquí no debe romper la edición del Sheet
  }
}

// ── Aviso emergente en la hoja cuando un correo que dispara una edición no salió
// (2 dic 2026). Antes el único rastro era la columna "Notificación… enviada" vacía y un
// error en Ejecuciones. Un solo aviso por edición con todos los folios; se queda hasta
// que lo cierren (-1). Si no hay hoja abierta (activador por horario), no hace nada. ──
function aseAvisarCorreoNoEnviado_(fallas) {
  if (!fallas || !fallas.length) return;
  try {
    SpreadsheetApp.getActiveSpreadsheet().toast(fallas.join(' · '), 'OTDE · No salió el correo', -1);
  } catch (err) {}
}

// ── Avisa que ya hay fecha de visita programada: un solo correo (to =
// solicitante, cc = Zona/Sector si hay contacto(s) registrados), mismo
// patrón que aseNotificarCierre. ──
// `fila` en orden canónico (aseFilaCanonica_).
function aseNotificarFechaProgramada(fila) {
  try {
    const folio = fila[ASE['Folio']];
    const tipo = fila[ASE['Tipo de Asesoría']];
    const nombre = fila[ASE['Nombre']];
    const cct = fila[ASE['CCT']];
    const sector = fila[ASE['Sector']];
    const zona = fila[ASE['Zona']];
    const escuela = fila[ASE['Escuela']];
    const correo = String(fila[ASE['Correo']] || '').trim();
    const tipoSolicitante = String(fila[ASE['Tipo de solicitante']] || '').trim();
    const fechaProgramadaRaw = fila[ASE['Fecha programada de visita']];
    const fechaProgramada = fechaProgramadaRaw instanceof Date
      ? Utilities.formatDate(fechaProgramadaRaw, 'America/Mexico_City', 'dd/MM/yyyy')
      : String(fechaProgramadaRaw || '');

    // Sin correo no hay a quién avisar: cuenta como atendido (nada que reintentar).
    if (!correo) return true;

    const contactos = aseFiltrarContactosPorTipo(
      aseBuscarContactosZonaSector(sector, zona), tipoSolicitante);
    const cc = contactos.map(c => c.correo).join(',');
    const asunto = 'Tu solicitud de asesoría ya tiene fecha — ' + folio;
    const html = aseCorreoHtml_({
      titulo: 'Fecha de asesoría programada',
      introHtml: '<p style="margin:0 0 16px 0;font-size:15px;color:#333333;line-height:1.7;">Ya se programó la fecha de tu asesoría.</p>',
      filas: [
        { icono: '🎫', etiqueta: 'Folio', valor: folio },
        { icono: '📋', etiqueta: 'Tipo', valor: aseEscapeHtml_(tipo) },
        { icono: '📅', etiqueta: 'Fecha de la asesoría', valor: aseEscapeHtml_(fechaProgramada) },
        { icono: '🏫', etiqueta: 'Escuela / CCT', valor: aseEscapeHtml_(escuela || '') + ' — ' + aseEscapeHtml_(cct) },
        { icono: '👤', etiqueta: 'Solicitó', valor: aseEscapeHtml_(nombre) }
      ],
      ctaHref: ASE_CTA_SEGUIMIENTO,
      ctaTexto: 'Consultar estatus de tu solicitud'
    });

    const opciones = {
      to: correo,
      subject: asunto,
      htmlBody: html,
      name: 'OTDE | Oficina de Tecnología para el Desarrollo Educativo',
      replyTo: 'otde.nezahualcoyotl@dee.edu.mx'
    };
    if (cc) opciones.cc = cc;
    aseEnviarCorreo_(opciones);
    return true;
  } catch (err) {
    // El Sheet ya quedó actualizado; false = quien llama no marca "Sí" y el aviso queda pendiente.
    console.error('aseNotificarFechaProgramada: ' + err.message);
    return false;
  }
}

// ── Instala el trigger de cierre automático (seguro correrlo de nuevo:
// borra cualquier instalación previa antes de crear una nueva) ──
function aseInstalarTriggerCierre() {
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === 'aseOnEditCierre') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('aseOnEditCierre')
    .forSpreadsheet(SpreadsheetApp.getActiveSpreadsheet())
    .onEdit()
    .create();
  try { SpreadsheetApp.getUi().alert('Trigger de cierre automático instalado.'); } catch (err) {}
}

// ── Quita el trigger de cierre automático ──
function aseDesinstalarTriggerCierre() {
  let quitados = 0;
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === 'aseOnEditCierre') {
      ScriptApp.deleteTrigger(t);
      quitados++;
    }
  });
  try { SpreadsheetApp.getUi().alert(quitados + ' trigger(s) de cierre eliminado(s).'); } catch (err) {}
}

// ── Instala el trigger de notificación de fecha programada (seguro
// correrlo de nuevo: borra cualquier instalación previa antes de crear una
// nueva) ──
function aseInstalarTriggerProgramacion() {
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === 'aseOnEditProgramacion') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('aseOnEditProgramacion')
    .forSpreadsheet(SpreadsheetApp.getActiveSpreadsheet())
    .onEdit()
    .create();
  try { SpreadsheetApp.getUi().alert('Trigger de programación de visita instalado.'); } catch (err) {}
}

// ── Quita el trigger de notificación de fecha programada ──
function aseDesinstalarTriggerProgramacion() {
  let quitados = 0;
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === 'aseOnEditProgramacion') {
      ScriptApp.deleteTrigger(t);
      quitados++;
    }
  });
  try { SpreadsheetApp.getUi().alert(quitados + ' trigger(s) de programación eliminado(s).'); } catch (err) {}
}

// ============================================================
// REORDENAR COLUMNAS DE SOLICITUDES (oct 2026) — mismo patrón que
// reordenarColumnasCursos_() de formacion-docente.gs. Mueve cada columna con
// moveColumns() (se conservan formatos, dropdowns, semáforo y notas) al orden de
// ENCABEZADOS_ASE_SOLICITUDES. Antes de mover deja una copia completa
// "Solicitudes_respaldo_AAAAMMDD" y después compara columna por columna. Las
// columnas que no son del sistema (agregadas a mano) se quedan al final, con sus datos.
// Toma el mismo candado que doPost, para no cruzarse con un envío a la mitad.
// ============================================================
function aseReordenarColumnasSolicitudes() {
  SpreadsheetApp.getUi().alert(aseReordenarColumnasSolicitudes_().mensaje);
}

function aseReordenarColumnasSolicitudes_() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    return { ok: false, mensaje: 'Hay una solicitud registrándose en este momento. Intenta de nuevo en unos segundos.' };
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const hoja = aseObtenerHojaSolicitudes(); // agrega al final los encabezados que falten
    SpreadsheetApp.flush();
    const antes = hoja.getDataRange().getValues();
    const enc = antes[0].map(function (h) { return String(h).trim(); });

    const yaOrdenada = ENCABEZADOS_ASE_SOLICITUDES.every(function (h, k) { return enc[k] === h; });
    if (yaOrdenada) return { ok: true, mensaje: 'Solicitudes ya está en el orden nuevo. No se cambió nada.' };

    // Respaldo completo antes de mover nada.
    const tz = 'America/Mexico_City';
    let nombreRespaldo = HOJA_ASE_SOLICITUDES + '_respaldo_' + Utilities.formatDate(new Date(), tz, 'yyyyMMdd');
    if (ss.getSheetByName(nombreRespaldo)) nombreRespaldo += '_' + Utilities.formatDate(new Date(), tz, 'HHmm');
    const respaldo = hoja.copyTo(ss).setName(nombreRespaldo);
    respaldo.setTabColor('#948A8E');
    ss.setActiveSheet(respaldo);
    ss.moveActiveSheet(ss.getNumSheets());

    // Mover cada columna a su lugar, de izquierda a derecha.
    ENCABEZADOS_ASE_SOLICITUDES.forEach(function (h, k) {
      const i = enc.indexOf(h);
      if (i === -1 || i === k) return;
      hoja.moveColumns(hoja.getRange(1, i + 1), k + 1);
      enc.splice(k, 0, enc.splice(i, 1)[0]);
    });
    SpreadsheetApp.flush();

    // Verificación: mismas filas y, columna por columna, los mismos valores
    // (incluidas las columnas agregadas a mano, que solo se recorren).
    const despues = hoja.getDataRange().getValues();
    const idxAntes = aseIndicesReales_(antes[0]);
    const idxDespues = aseIndicesReales_(despues[0]);
    const valor = function (v) { return v instanceof Date ? v.getTime() : String(v); };
    const diferencias = [];
    if (despues.length !== antes.length) diferencias.push('filas ' + antes.length + ' → ' + despues.length);
    if (despues[0].length !== antes[0].length) diferencias.push('columnas ' + antes[0].length + ' → ' + despues[0].length);
    Object.keys(idxAntes).forEach(function (h) {
      if (!(h in idxDespues)) { diferencias.push('falta ' + h); return; }
      for (let r = 1; r < antes.length; r++) {
        if (valor(antes[r][idxAntes[h]]) !== valor((despues[r] || [])[idxDespues[h]])) {
          diferencias.push(h + ' fila ' + (r + 1));
          break;
        }
      }
    });
    if (diferencias.length) {
      return { ok: false, mensaje: 'ATENCIÓN: la verificación encontró diferencias (' + diferencias.slice(0, 5).join('; ') +
        '). Los datos originales están completos en la hoja "' + nombreRespaldo + '". No captures nada y avisa antes de continuar.' };
    }

    aseConfigurarValidacionYSemaforo_();
    ss.setActiveSheet(hoja);
    const extras = enc.slice(ENCABEZADOS_ASE_SOLICITUDES.length).filter(Boolean);
    return { ok: true, respaldo: nombreRespaldo,
      mensaje: 'Listo: Solicitudes quedó en el orden nuevo (' + (antes.length - 1) +
        ' solicitud(es) verificadas columna por columna). Respaldo: "' + nombreRespaldo + '".' +
        (extras.length ? ' Columnas agregadas a mano que dejé al final: ' + extras.join(', ') + '.' : '') };
  } finally {
    lock.releaseLock();
  }
}

// ── Menú del Sheet ──
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('OTDE Asesorías')
    .addItem('Instalar trigger de cierre automático', 'aseInstalarTriggerCierre')
    .addItem('Desinstalar trigger de cierre automático', 'aseDesinstalarTriggerCierre')
    .addItem('Instalar trigger de programación de visita', 'aseInstalarTriggerProgramacion')
    .addItem('Desinstalar trigger de programación de visita', 'aseDesinstalarTriggerProgramacion')
    .addItem('Aplicar validación y semáforo', 'aseConfigurarValidacionYSemaforo')
    .addItem('Reordenar columnas de Solicitudes', 'aseReordenarColumnasSolicitudes')
    .addItem('Configurar conexión con Mantenimiento', 'aseConfigurarConexionMantenimientoMenu')
    .addItem('Probar verificación de mantenimiento (un CCT)', 'aseProbarVerificacionMenu')
    .addSeparator()
    .addItem('Cerrar con tickets de salida ahora', 'aseCerrarConTicketsMenu')
    .addItem('Instalar cierre diario con tickets de salida', 'aseInstalarTriggerTickets')
    .addToUi();
}

// ============================================================
// Cierre automático con los tickets de salida (27 nov 2026)
// ============================================================
// Una asesoría de Banco de Materiales y Chuka cuyo día programado ya pasó y que tiene
// tickets de salida (ticket-asesoria.gs, ?action=ticketsPorCct) de su CCT para ese día
// se cierra sola: Fecha de realización = día programado, Asistentes = número de tickets
// (solo si estaba vacío) y Estatus = Resuelto, con el mismo correo de cierre de siempre.
// Asistentes es un punto de partida: no todos llenan el ticket (26 nov: 11 tickets, 13
// asistentes), así que Nancy recibe un Telegram para corregirlo con la lista de asistencia.
// Excel básico no usa ticket: se sigue cerrando a mano. Corre una vez al día (20:00)
// y desde el menú. Un setValue() del script no dispara aseOnEditCierre: el correo y el
// "Notificación de cierre enviada" = Sí se hacen aquí.
const ASE_TKT_URL_POR_DEFECTO = 'https://script.google.com/macros/s/AKfycbwZGkr1EUJy2tMiJZy_ejAxO1xRUBrkHrYTWoH6edcz8695Nx88OIKtrkmpRqdh2jA/exec';
const ASE_TIPO_CON_TICKET = 'Banco de Materiales y Chuka';

function aseCerrarConTickets_() {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty('TKT_URL') || ASE_TKT_URL_POR_DEFECTO;
  const token = props.getProperty('PANEL_TOKEN');
  if (!token) throw new Error('Falta PANEL_TOKEN en este proyecto.');
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_ASE_SOLICITUDES);
  const filas = aseFilasCanonicas_(hoja);
  const zona = 'America/Mexico_City';
  const hoy = Utilities.formatDate(new Date(), zona, 'yyyy-MM-dd');

  const candidatas = [];
  filas.forEach(function (r, i) {
    const estatus = String(r[ASE['Estatus']] || '').trim();
    const programada = aseFechaProgramadaComoDate_(r[ASE['Fecha programada de visita']]);
    if (String(r[ASE['Tipo de Asesoría']] || '').trim() !== ASE_TIPO_CON_TICKET) return;
    if (estatus === 'Resuelto' || estatus === 'Rechazado' || !programada) return;
    const dia = Utilities.formatDate(programada, zona, 'yyyy-MM-dd');
    if (dia > hoy) return;
    candidatas.push({ fila: i + 2, r: r, programada: programada, dia: dia, cct: String(r[ASE['CCT']] || '').trim().toUpperCase() });
  });
  if (!candidatas.length) return [];

  // Dos folios abiertos del mismo CCT y día: los tickets no dicen de cuál es cada
  // uno (se cerrarían los dos con todos). Se dejan para Nancy (ROADMAP 45).
  const porClave = {};
  candidatas.forEach(function (c) { porClave[c.cct + '|' + c.dia] = (porClave[c.cct + '|' + c.dia] || 0) + 1; });

  const desde = candidatas.reduce(function (m, c) { return c.dia < m ? c.dia : m; }, hoy);
  const resp = UrlFetchApp.fetch(url + '?action=ticketsPorCct&token=' + encodeURIComponent(token) +
    '&desde=' + desde + '&hasta=' + hoy, { muteHttpExceptions: true, followRedirects: true });
  const datos = JSON.parse(resp.getContentText());
  if (datos.status !== 'ok') throw new Error('Ticket de salida respondió: ' + (datos.mensaje || datos.status));
  const conteo = {};
  datos.items.forEach(function (x) { conteo[x.cct + '|' + x.sesion] = x.tickets; });

  const cerradas = [];
  const sinCerrar = [];
  candidatas.forEach(function (c) {
    const tickets = conteo[c.cct + '|' + c.dia];
    if (!tickets) return;
    if (porClave[c.cct + '|' + c.dia] > 1) {
      sinCerrar.push({ folio: c.r[ASE['Folio']], escuela: c.r[ASE['Escuela']], cct: c.cct, dia: c.dia, tickets: tickets });
      return;
    }
    const col = function (n) { return aseCol_(hoja, n); };
    // La fecha ya entendida (Date), no el texto crudo: "Fecha de realización" pide fecha.
    if (!c.r[ASE['Fecha de realización']]) hoja.getRange(c.fila, col('Fecha de realización')).setValue(c.programada);
    if (c.r[ASE['Asistentes']] === '' || c.r[ASE['Asistentes']] === null) hoja.getRange(c.fila, col('Asistentes')).setValue(tickets);
    hoja.getRange(c.fila, col('Estatus')).setValue('Resuelto');
    let avisoOk = true;
    if (String(c.r[ASE['Notificación de cierre enviada']] || '').trim() !== 'Sí') {
      avisoOk = aseNotificarCierre(aseFilaCanonica_(hoja, c.fila));
      // Solo si el correo salió (docs/QA-NOTES.md #8/#40): vacío = aviso pendiente.
      if (avisoOk) hoja.getRange(c.fila, col('Notificación de cierre enviada')).setValue('Sí');
    }
    cerradas.push({ folio: c.r[ASE['Folio']], escuela: c.r[ASE['Escuela']], cct: c.cct, dia: c.dia, tickets: tickets, avisoOk: avisoOk });
  });
  if (cerradas.length || sinCerrar.length) aseAvisarCierresConTickets_(cerradas, sinCerrar);
  cerradas.sinCerrar = sinCerrar;
  return cerradas;
}

// Telegram a Nancy (mismo bot y chat que las solicitudes nuevas).
function aseAvisarCierresConTickets_(cerradas, sinCerrar) {
  try {
    const props = PropertiesService.getScriptProperties();
    const token = props.getProperty('TELEGRAM_BOT_TOKEN');
    const chatId = props.getProperty('TELEGRAM_CHAT_ID');
    if (!token || !chatId) return;
    const linea = function (c) {
      return c.folio + ' — ' + aseEscapeMarkdown_(c.escuela || c.cct) + ' (' + c.dia + '): ' + c.tickets + ' ticket(s)';
    };
    let texto = '';
    if (cerradas.length) {
      texto += '✅ *Asesorías cerradas con los tickets de salida*\n' +
        cerradas.map(function (c) {
          return linea(c) + (c.avisoOk === false ? ' — el correo de cierre no salió: para reenviarlo, borra la celda de Estatus y vuelve a elegir Resuelto' : '');
        }).join('\n') +
        '\nRevisa *Asistentes* con la lista de asistencia: no todos llenan el ticket.';
    }
    if (sinCerrar && sinCerrar.length) {
      texto += (texto ? '\n\n' : '') + '⚠️ *Sin cerrar: dos o más folios del mismo CCT y día*\n' +
        sinCerrar.map(linea).join('\n') +
        '\nLos tickets no dicen de cuál folio son: ciérralos a mano.';
    }
    UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'post', payload: { chat_id: chatId, text: texto, parse_mode: 'Markdown' }, muteHttpExceptions: true
    });
  } catch (err) {
    // Silencioso: el cierre ya quedó en la hoja.
  }
}

function aseCerrarConTicketsDiario() {
  try { aseCerrarConTickets_(); } catch (err) { console.error('aseCerrarConTicketsDiario: ' + err.message); }
}

function aseCerrarConTicketsMenu() {
  const ui = SpreadsheetApp.getUi();
  try {
    const cerradas = aseCerrarConTickets_();
    const sinCerrar = cerradas.sinCerrar || [];
    let msg = cerradas.length
      ? 'Cerradas ' + cerradas.length + ':\n\n' + cerradas.map(function (c) {
          return c.folio + ' — ' + c.tickets + ' ticket(s)' + (c.avisoOk === false ? ' (el correo de cierre no salió: para reenviarlo, borra la celda de Estatus y vuelve a elegir Resuelto)' : '');
        }).join('\n') + '\n\nRevisa Asistentes con la lista de asistencia.'
      : 'No hay asesorías de Banco de Materiales y Chuka con fecha ya pasada y tickets de salida por cerrar.';
    if (sinCerrar.length) {
      msg += '\n\nSin cerrar (dos o más folios del mismo CCT y día, ciérralos a mano):\n' +
        sinCerrar.map(function (c) { return c.folio + ' — ' + c.cct + ' ' + c.dia; }).join('\n');
    }
    ui.alert(msg);
  } catch (err) {
    ui.alert('No se pudo revisar: ' + err.message);
  }
}

function aseInstalarTriggerTickets() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'aseCerrarConTicketsDiario') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('aseCerrarConTicketsDiario').timeBased().everyDays(1).atHour(20).create();
  try { SpreadsheetApp.getUi().alert('Listo: cada día a las 20:00 se cierran las asesorías con tickets de salida. Confírmalo en "Activadores".'); } catch (err) {}
}

// Versiones de menú (con cuadro de diálogo) de la configuración de arriba: correr desde
// ▶️ una función que recibe argumentos la ejecuta sin ellos (docs/QA-NOTES.md #14).
function aseConfigurarConexionMantenimientoMenu() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Conexión con Mantenimiento',
    'Pega la URL de la aplicación web de Mantenimiento (termina en /exec). ' +
    'Usa el mismo PANEL_TOKEN que ya está configurado aquí.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const url = r.getResponseText().trim();
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) {
    ui.alert('La URL no parece de una aplicación web de Apps Script (debe terminar en /exec).');
    return;
  }
  aseConfigurarConexionMantenimiento(url);
  ui.alert('Listo. Prueba con "Probar verificación de mantenimiento (un CCT)".');
}

function aseProbarVerificacionMenu() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Probar verificación', 'Escribe un CCT (ej. 15DPR0860F):', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  ui.alert(aseVerificarMantenimiento_(r.getResponseText(), ''));
}

// ── Respuesta de texto plano (evita preflight CORS) ──
function aseTextResponse(text) {
  return ContentService
    .createTextOutput(text)
    .setMimeType(ContentService.MimeType.TEXT);
}
