# Fase 11 — Impresión, PDF, exportaciones y panel de seguridad/privacidad/autonomía (RC1 M2)

Fecha local: 26/12/2026, El Salvador. Rama `rc1-m2-seguridad`. Apertura en `753f1549a6fd2891205f1b54bea356808f80c3bf`, posterior a aceptación expresa registrada en [cierre-fase-10.md](cierre-fase-10.md). Corte de regresión acreditada: [CI #446](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52032356913), job 160881614768, 479/479 (68 lógica + 144 formularios + 267 Playwright). [CI #447 del cierre](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52033720687) todavía en curso al consultar; no anticipar conclusión. Se preservan 90 V / 67 P / 13 B (051–220), bloqueos 066,091,096,107,118,119,120,124,125,127,130,139,178, 069 P y F19 bloqueada; reservas R9-A–D, R10-A–D y anteriores intactas. No tocar matriz literal, V2, experimentos congelados, workflows, main, migración principal, correlativos, publicación ni archivo parroquial real.

| Intervención | Requisitos | Alcance |
|---|---|---|
| P11.1 | 221–225 | Reutilización y revisión de sesión, expedición, reimpresión, bloqueo, recursos de impresión. |
| P11.2 | 226–230 | PDF/CSV, advertencias, autorización, neutralización de fórmulas, ausencia de identificadores impresos y límites de custodia; integrar ensayos diferenciales sobre impresión que falten. |
| P11.3 | 231–235 | Panel y controles existentes de protección, credenciales, bloqueo, recuperación y copias; no integrar candidatos experimentales. |
| P11.4 | 236–240 | Historial de seguridad, autenticación sensible, ausencia de telemetría y minimización; orientaciones institucionales. |
| P11.5 | 221–240 | Dictamen individual, reservas y propuesta de cierre. |

## 1. P11.1 — Revisión de evidencia existente y estado provisional

Se revisó el V2 congelado (index.html blob 9dcab42825ad59fa7fa519b482cb986fb1cffd48) en el corte exacto y los casos de seguridad.spec.cjs, documentación de las fases 7–10, resultados de dispositivos y log directo CI #446. No se ejecutaron nuevas pruebas físicas, no se imprimieron documentos ni se generaron PDF reales. Se distingue registro de expedición electrónica preservada de solicitud de impresión y resultado en papel/PDF.

| Nº | Requisito literal | Estado provisional y alcance |
|---|---|---|
| 221 | Exigir una sesión válida para generar documentos. | V en rutas de aplicación revisadas: guardas de sesión/busy, validación de borrador, revocación antes de persistir, autorización separada para índices/informes y rechazo de impresión/exportación durante bloqueo comprobados. No asegura la cola del SO ni protege contra código comprometido del mismo origen. |
| 222 | Permitir la expedición y reimpresión de documentos vigentes sin autenticación adicional. | V — 065/F03, dos casos online/offline y ratificación 12/12 del operador, expedición y reimpresión sin prompt adicional. Confirmación/justificación no equivalen a reautenticación. |
| 223 | Impedir la reimpresión ordinaria de documentos anulados. | V — P7.4 y P7.5: estado void, acciones ordinarias ausentes, intento por funciones denegado, copia/anulación e inventario conservados. No revoca copias externas ni autentica identidad del responsable declarado. |
| 224 | Proteger y limpiar las vistas previas al bloquear la aplicación. | P — limpieza DOM comprobada incluso con bloqueo pendiente, y limpieza histórica al final; riesgo 139 de repoblación interna en bloqueo pendiente permanece, falta evidencia diferencial de estado imprimible y revocación en cada transición para cierre integral. |
| 225 | Gestionar de forma segura los recursos temporales de impresión. | P — buffers rpPrint/daPrintArea, reglas @page y clases temporales con limpieza en finally/afterprint, controles aprobados; no acreditar resultado físico, borrado de spool/archivo ni limpieza en todas las interrupciones. #paper ordinario permanece tras imprimir hasta ocultación/bloqueo/navegación. |

### 1.1 Rutas concretas de V2

| Ruta | Guardas y ciclo de vida (index.html) |
|---|---|
| Vista previa / expedición ordinaria | L224–231: issueClear/hideDocument limpian estado; preview requiere vaultKey y no busy, issueDraft no imprimible por @media print, compara vista regenerada y exige fila archivada; issueCommit valida copia y revisión del archivo antes de persistir, confirma sin pedir de nuevo la clave. La copia contiene árbol documental, registro e institución propios. L316: issuePrint requiere sesión/no busy y, para issuePending, histFresh + rpAllowed antes de invocar impresión. El handler intrínseco anterior se envuelve. No afirmar control del comando nativo de impresión del navegador ni de toda transición asincrónica. |
| Histórico | L245,248,252: histClose borra detalle/papel, histFresh verifica estado de archivo; vista histórica reconstruye árbol y marca estado sin edición. L271–282: rpAllowed sólo issued; rpOpen comprueba frescura y estado, rpConfirm revalida, exige motivo, compara persistencia y bloqueos, almacena solicitud y prepara rpPrint sólo tras confirmación. L297–316: anulaciones requieren autenticación y conservan original; anPrint reconsulta estado. CSS oculta histórico/draft para impresión ordinaria; no garantiza eliminación de archivos ya exportados. |
| Índice administrativo | L68: advierte PDF sin cifrar, exige sesión, autorización y selección vigente, limpia paper inicial, construye tabla local. Confirmación de descarga/impresión no certificada. |
| Archivo documental (índice/informe) | L338–343: preview autorizado ligado a sesión/raw, filtros e institución; daPrint revoca aprobación, copia nodos a área temporal, aplica @page según orientación y borra área, regla y vista previa en finally. daClose elimina autorización y contenido; afterprint complementa. |
| Bloqueo | L12 y L428–440: invalida generación y grants; en busy deja pendingLock, oculta form, borra vistas y buffers, quita clases de impresión y cierra diálogos; bloqueo final elimina clave y estado. No afirmar borrado instantáneo de toda referencia JS local/GC, ni de recursos de SO. P7.2.3 y P6.5.2 conservaron el hallazgo de consulta/repoblación oculta durante la operación pendiente. |

### 1.2 Evidencia positiva y negativa reutilizada

En log directo [CI #446](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52032356913) del corte (todos PASS):

- seguridad.spec.cjs L96: índice PDF administrativo, cancelación/contraseña errónea sin documento, autorización válida y paper vacío tras bloqueo.
- L108: doce vistas/buffers sintéticos limpiados inmediatamente durante busy + pendingLock, cuatro clases retiradas, daPageStyle eliminado y áreas ocultas; no resultado real de spool.
- L277 (dos casos): seis operaciones ordinarias online/offline, cero prompts en sesión, expedición y una solicitud de reimpresión con stub, archivo autenticado con 1 registro/expedición/reimpresión y fotografía. F03 en [resultados-dispositivos.md](resultados-dispositivos.md) ratifica 12/12 manuales en Windows/Chrome sin contraseña adicional. El operador informó haber impreso físicamente una constancia (F01, sección de evidencia, sin imagen del papel ni revisión instrumental de salida); no extrapolar a 24 modelos, equivalencia visual o descarga de PDF.
- L562/L753: exportaciones documental CSV/PDF con autorización separada, cancelación/rechazo, revocación por bloqueo/filtros, preview limpio; los índices/informes no son equivalentes a reimpresión de documento individual. Sin reautenticación adicional sólo para operación ordinaria autorizada por sesión activa.
- P73_ADMIN_HISTORY_EVIDENCE: cinco ramas administrativas, seis expediciones/seis revisiones, copias independientes, cancelación/rechazo sin alteración, bloqueo limpio; no impresión ni descarga.
- P74_ADMIN_OPERATIONS_EVIDENCE (L2466): dos solicitudes (impresión/PDF) y una anulación; cancelaciones, motivo insuficiente y credencial incorrecta denegadas, acciones de anulada ausentes, llamada rpOpen/rpConfirm negada, dos llamadas totales al stub, copia y respaldo exactos, área limpia, bloqueo limpio, offline, physicalPrint=false, pdfDownloaded=false. P75_READONLY_HISTORY_EVIDENCE: histórico solo lectura, expedición de borrador denegada, original y copia intactos, acciones de anulada negadas.
- P72_PENDING_ADMIN_CHARACTERIZATION: pending=true, cryptoDenied=true, printEmpty=true, pero filterRetained/internalIndex/hiddenResult=true. No reclasificar el bloqueo 139 ni confundir ausencia de impresión con inexistencia de estado interno.
- P95_PRINT_STYLES: 2 modos CSP experimental, dos previsualizaciones y dos stubs por modo; static-hashes sin regla @page, page-hashes con letter landscape/portrait, limpieza e inventario intactos, physicalPrint/actualPDF=false. P9.3 conserva defecto de white-space en recaptura (199 P). P105 confirma vista previa literal y estado cifrado conservados tras reconexión, no impresión.

### 1.3 Decisión de optimización

No repetir los casos ordinarios, la anulación, la campaña Windows ni los bloqueos físicos ya ratificados. P11.1 se documenta con evidencia suficiente para 221–223 dentro del alcance indicado, 224–225 parciales. P11.2 debe revisar advertencias explícitas y exportación CSV/neutralización, identificadores técnicos y límites externos. Si una comprobación diferencial es imprescindible, combinarla con P11.2 en perfil Chromium descartable: estados de CSS media print (borrador/visible/histórico/lock), autorización revocada o excepción simulada en print, limpieza de áreas/clases/reglas, sin reemitir documentos reales; sólo fixtures y stub/PDF sintético si corresponde, distinguir estrictamente salida de navegador de papel/cola física. No atribuir validación de PDF real a stubs. No crear correlativos, QR ni códigos de barras siquiera como funcionalidad experimental de impresión. No requiere intervención nueva del titular en P11.1.

La matriz inicial queda intacta; el dictamen final es P11.5. El commit de apertura/revisión es exclusivamente documental, ejecutará CI ordinario; verificar su conclusión después, sin anticipar éxito.
