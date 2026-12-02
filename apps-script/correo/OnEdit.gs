/**
 * Un solo trigger onEdit para todo el proyecto — enruta por el
 * nombre de la hoja editada a la función de revisión de ese tipo
 * (cada una vive en su propio archivo: Alta.gs, CambioContrasena.gs,
 * Reset2FA.gs, CambioYReset.gs, Incidencias.gs). Más simple de
 * instalar/mantener que un trigger por hoja.
 *
 * Cada función de revisión repite el mismo cuidado que el proyecto
 * viejo (OnEditTrigger.gs): no usa e.value porque solo existe en
 * ediciones de una sola celda — si el dato llega por pegado/arrastre
 * de varias celdas a la vez, e.value viene undefined y el disparo se
 * pierde en silencio. Cada una lee el valor real de la celda y
 * revisa si su columna de disparo cae dentro del rango editado, sin
 * importar su tamaño.
 */
function onEditWebform(e) {
  if (!e || !e.range) return;
  CORREO_NO_ENVIADOS_ = [];

  const nombreHoja = e.range.getSheet().getName();

  switch (nombreHoja) {
    case HOJA_ALTA:
      altaRevisarEdicion(e);
      break;
    case HOJA_CAMBIO:
      cambioRevisarEdicion(e);
      break;
    case HOJA_RESET:
      resetRevisarEdicion(e);
      break;
    case HOJA_CAMBIO_RESET:
      cambioResetRevisarEdicion(e);
      break;
    case HOJA_INCIDENCIAS:
      incidenciaRevisarEdicion(e);
      break;
  }

  // Seguimiento de SIGEE y rechazos (Seguimiento.gs): corre después de la
  // revisión de cada tipo, para leer el estado ya actualizado.
  segRevisarEdicion_(e);

  correoAvisarNoEnviados_();
}

// ── Aviso emergente cuando un correo que dispara una edición no salió (2 dic 2026).
// Antes solo quedaba en el registro (Logger) y la columna vacía. Cada revisión anota
// el folio con correoAnotarNoEnviado_() y al final sale un solo aviso con todos; se
// queda hasta que lo cierren (-1). ──
var CORREO_NO_ENVIADOS_ = []; // var: la usan varios archivos del proyecto

// `err` (opcional): la causa va al final, para no reintentar a ciegas si el problema es
// el dato (un correo personal vacío o mal escrito) y no el envío.
function correoAnotarNoEnviado_(hoja, fila, comoReintentar, que, err) {
  try {
    const headers = hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0]
      .map(function (h) { return (h || '').toString().trim(); });
    const iFolio = indexOfHeader(headers, 'Folio');
    const folio = iFolio === -1 ? 'fila ' + fila : String(hoja.getRange(fila, iFolio + 1).getValue()).trim() || 'fila ' + fila;
    const causa = err && err.message ? ' (causa: ' + String(err.message).slice(0, 80) + ')' : '';
    CORREO_NO_ENVIADOS_.push(folio + (que ? ' (' + que + ')' : '') + ': ' + comoReintentar + causa);
  } catch (err) {}
}

function correoAvisarNoEnviados_() {
  if (!CORREO_NO_ENVIADOS_.length) return;
  try {
    SpreadsheetApp.getActiveSpreadsheet().toast(CORREO_NO_ENVIADOS_.join(' · '), 'OTDE · No salió el correo', -1);
  } catch (err) {}
  CORREO_NO_ENVIADOS_ = [];
}

/**
 * Ejecutar UNA SOLA VEZ para instalar el activador limpiamente.
 */
function recrearTriggerWebform() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const triggers = ScriptApp.getProjectTriggers();
  for (const trigger of triggers) {
    if (trigger.getHandlerFunction() === 'onEditWebform') {
      ScriptApp.deleteTrigger(trigger);
    }
  }

  ScriptApp.newTrigger('onEditWebform')
    .forSpreadsheet(ss)
    .onEdit()
    .create();

  Logger.log('✅ Trigger onEditWebform instalado correctamente');
}
