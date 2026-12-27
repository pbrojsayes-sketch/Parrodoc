# Cierre condicionado propuesto — Fase 11, RC1 M2 (P11.5)

Fecha local: 26/12/2026, El Salvador. Rama `rc1-m2-seguridad`. Corte evaluado `f41d091c63faca53cf4767e76059bec645df7a47`. Fuente de detalle [fase-11.md](fase-11.md), matriz literal [matriz-250.md](matriz-250.md), dictamen anterior [cierre-fase-10.md](cierre-fase-10.md). Candidato V2 congelado `c22bebe5f57dd716e31cfc1e964ee11e71a47faf`. **Dictamen de auditoría; aceptación expresa del titular pendiente. No equivale a aprobación de explotación, promoción, migración o M2 completo.**

## 1. Regresión y evidencia diferenciada

| Intervención | Evidencia y resultado |
|---|---|
| P11.1 | Revisión de rutas activas de sesión, expedición/reimpresión y limpieza, con resultados de fases anteriores y CI [#447](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52033720687), job 160886026878, y [#448](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52034172936), job 160887506712: 479/479 cada una, según logs cotejados en fase-11 §2. |
| P11.2 | [#449](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52035131160), job 160890630804, 480/481: un fallo real de visibilidad del índice documental. Se conserva evidencia negativa. [#450](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52036220513), job 160894177157, 481/481: caracterización diferencial y resto de controles aprobados, no reparación de R11-A. |
| P11.3 | Revisión documental de panel y controles, evidencia de V2 y laboratorios diferenciada. [#451](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52037946868), job 160899710654, 481/481 confirmado por lectura de logs. |
| P11.4 | Revisión documental de acontecimientos locales, autenticación, red, minimización y custodia. R11-B descubierto por inspección, no implementado. [#452](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52039273437), job 160903945640, success, logs leídos directamente en P11.5: **68 lógica + 144 formularios + 269 Playwright = 481/481**. |
| P11.5 | Consolidación documental individual y cotejo de alcance, sin nueva campaña manual ni otros ensayos. No sumar regresiones repetidas, microcontroles internos ni comprobaciones declaradas por operador al total. |

#452 emite P112_CSV_BYTES (2 rutas, 5 filas por ruta, 26 microcontroles, 7/9 columnas, BOM, celdas exactas, prefijos neutralizados, 2 avisos/reautenticaciones, conservación exacta, sin hoja de cálculo ni datos reales); P112_DA_PRINT_LIMITATION (ancestor:form, ancestorDisplay:none, areaDisplay:block, rects:0, visible:false, functionalDefect:true); P112_PRINT_BOUNDARY (borrador/histórico ocultos, expedido visible, PDF generado, pdfText:unavailable, ausencia de IDs técnicos en DOM probado, índice no imprimible, dos fallos simulados, limpieza/revocación, no impresión después de bloqueo, solicitud persistida y payload exacto; sin impresión física, sin datos reales). P105_OFFLINE_ISOLATION confirma corte de transporte, reapertura y conservación, 12 observaciones HTTP, 8 de worker, 4 sondas calibradas, cero inesperadas/bloqueadas/WebSocket en recorrido probado; no certificado de red universal.

Las pruebas de caracterización exitosas no corrigen los defectos que reproducen. El PDF Chromium no tiene texto extraído por falta de pdftotext en runner; la cabecera PDF y el DOM visible son evidencia separada. Las 24 vistas previas de M1 no acreditan 24 PDFs expedidos útiles ni salida de papel. CSV parseado no certifica comportamiento Excel/Calc. F01/F03/F05/F06/F07/F08/F10–F16/F18 de [resultados-dispositivos.md](resultados-dispositivos.md) se reutilizan como ratificaciones del titular, no como nueva inspección independiente; Android fuera del alcance manual decidido previamente. D07/E05 y otros prototipos conservan su alcance experimental. No operar con archivos reales.

## 2. Cotejo de preservación

[Comparación apertura → corte](https://github.com/pbrojsayes-sketch/Parrodoc/compare/753f1549a6fd2891205f1b54bea356808f80c3bf...f41d091c63faca53cf4767e76059bec645df7a47): ahead 5, behind 0. Tres rutas únicamente, todas en auditoria/m2: cierre-fase-10.md (ratificación, +4 líneas), fase-11.md (+218 líneas), seguridad.spec.cjs (+155 líneas, sin eliminaciones). Cotejo de contenido de seguridad.spec.cjs contra apertura, blob anterior 6df0815b757da745c13cbde0cdc153efc7e550f9: **prefijo anterior íntegro, idéntico carácter a carácter**, dos casos agregados P11.2.1 y P11.2.2; blob final 88c90f1ad7f9eebe2e4fd774070a20b0c5b84471. El segundo se rectificó tras #449 para reproducir y caracterizar el defecto de V2 sin alterar el candidato; no se considera éxito del comportamiento de impresión originalmente esperado.

Cotejo directo de los cuatro blobs activos contra valores de cierre previo/V2 y matriz literal:

| Ruta | Blob Git confirmado |
|---|---|
| index.html | 9dcab42825ad59fa7fa519b482cb986fb1cffd48 |
| sw.js | 877d02af265a08be00c037a1c9096d33be94bc1b |
| manifest.webmanifest | 1ccd9a9e9ea138071c3aeda76606fd41a6438ff1 |
| icon.svg | dc2784a2c0d850f92d5bdd69b926d15ecceb70cc |
| auditoria/m2/matriz-250.md | 5f6769f06c6f4b946a8fe896a18888fd66a822d0 |

Coinciden. Por la comparación de rutas tampoco se modificaron los laboratorios congelados, dependencias ni workflows durante la fase. No afirmar verificación de bytes del artefacto físico instalado por el titular ni manipular archivo habitual. Se conserva main, sin fusión, publicación, activación de migración ni correlativos en el trabajo efectuado.

## 3. Dictamen individual 221–240

V = verificado en alcance funcional probado o documental cuando el literal consiste en revisión/documentación; P = evidencia parcial/alcance insuficiente; B = bloqueo del requisito para promoción. Fuente literal matriz-250; referencias § de fase-11.md salvo indicación. Consolidación sin reclassificar por el solo hecho de CI verde. Todos los requisitos 221–240 quedan evaluados, no todos cumplidos.

| Nº | Requisito literal | Estado | Evidencia y límite |
|---|---|---|---|
| 221 | Exigir una sesión válida para generar documentos. | V | §1.1–2; guardas de sesión, revocación y autorizaciones; P112_PRINT_BOUNDARY confirma no impresión adicional tras bloqueo. No protección del SO ni código comprometido del origen. |
| 222 | Permitir la expedición y reimpresión de documentos vigentes sin autenticación adicional. | V | §1.2; seguridad.spec L277 online/offline, F03 12/12 ratificadas. Solicitud no equivale a impresión física. Índices/exportaciones/confidenciales son rutas diferentes. |
| 223 | Impedir la reimpresión ordinaria de documentos anulados. | V | §1, P7.4/P7.5: estado void, rechazo y conservación de historia/copia. No revocación de copias externas. |
| 224 | Proteger y limpiar las vistas previas al bloquear la aplicación. | P | §1, §2.6: L108, C01/P7/P9 y P112 limpieza, revocación y no impresión tras bloqueo. 139 B (consultas/repoblación interna durante bloqueo pendiente) y falta de cobertura integral permanecen. |
| 225 | Gestionar de forma segura los recursos temporales de impresión. | P | §1, §2.3–6, dos fallos simulados y limpieza, R11-A índice no imprimible; #paper ordinario y cola fuera del alcance. No borrado físico. |
| 226 | Advertir que los PDF generados pueden contener información sin cifrar. | P | §2.1 avisos en índices/informes; flujo ordinario carece de advertencia contextual equivalente. Manual no sustituye aviso. |
| 227 | Exigir autenticación adicional para exportaciones CSV confidenciales y advertir sobre su protección. | V | §2.1–2; F12 27/27 ratificadas, #452 dos rutas con aviso/reauth y guardas; no cifrado de CSV descargado. |
| 228 | Impedir la ejecución de fórmulas maliciosas mediante exportaciones CSV. | P | P112_CSV_BYTES, 26 microcontroles y contenido exacto en dos rutas; sin ensayar comportamiento de hoja de cálculo/guardado/reapertura. |
| 229 | Impedir correlativos, códigos QR, códigos de barras e identificadores técnicos impresos. | P | §2.3–6, revisión de plantillas y DOM de constancia expedida ficticia; no identificación automática detectada, referencias originales conservadas; texto PDF no extraído, resto de modelos no certificado, R11-A. No agregar identificadores. |
| 230 | Documentar los límites de protección de la cola de impresión, archivos descargados y documentos físicos. | V documental | §2.4, límites y custodia explícitos; no certifica dispositivo físico del titular. |
| 231 | Incorporar un panel centralizado que muestre el estado real de protección del archivo. | P | §3.1: controles dispersos, diagnóstico y fecha de generación, no resumen veraz de cobertura/recuperación/verificación. R8-C y 107/118 B siguen. |
| 232 | Incorporar controles para cambiar la contraseña maestra. | V | §3.2, L220/L596/D02 L876/898, F14 13/13; autorización, preventivo independiente y bloqueo. No universalidad transaccional/custodia física. |
| 233 | Incorporar controles para configurar el bloqueo automático y ejecutar el bloqueo manual. | V | §3.2, L65/70/76/190/308/322/409; F05–F08/F10. Configuración autenticada y coordinación, tiempos declarados por operador. No ejecución garantizada durante suspensión. |
| 234 | Incorporar controles para administrar la recuperación opcional de acceso. | P | §3.3, laboratorios D07/E05 y ratificaciones W; V2 no ofrece recuperación. 066/091/096 B y F19 bloqueada. |
| 235 | Incorporar accesos para generar, verificar y restaurar respaldos protegidos. | V | §3.4, L128/578/629/682/808/P8.2, F05/F13/F14/F16; JSON/PDOC accesibles; no prueba de custodia o restauración universal, F17 parcialmente trazable. |
| 236 | Incorporar un historial local protegido de acontecimientos de seguridad, sin contraseñas ni datos sacramentales. | B | §4.1 R11-B, inspección activa E01/E02/F01: mensajes/transitorios/historial documental no constituyen ese registro. No se identifica implementación de historial protegido en V2. |
| 237 | Exigir autenticación adicional para modificar la configuración de seguridad y eliminar completamente el archivo local. | V | §4.2; L190/248/438/450/596, F05/F14/F15 (11/11 F15), cancelación, reauth, eliminación lógica, marcador y preventivo. No borrado forense ni resistencia a edición directa del perfil. |
| 238 | Verificar la ausencia de publicidad, telemetría, rastreadores y transmisión automática de datos parroquiales. | P | §4.3, P10.2/P105 #452: recursos sin dependencias de publicidad/rastreo declaradas y cero tráfico inesperado en recorrido calibrado. 219 P permanece, no garantía de todo alojamiento/protocolo/navegador. |
| 239 | Revisar la minimización de datos personales, especialmente los relativos a menores y documentación sacramental. | V documental | §4.4 inventario por categorías, campos, necesidad, límites y mejoras. No certifica minimización plenamente aplicada, ni modifica orígenes ni acredita cumplimiento jurídico. |
| 240 | Preparar orientaciones de custodia, privacidad y conservación de la información parroquial, distinguiendo las limitaciones técnicas de las responsabilidades institucionales. | V documental | §4.5 y §2.4; orientaciones para aprobación institucional, no imposición de retención ni certificación de aplicación. |

**Balance fase 11: 11 V (221–223,227,230,232–233,235,237,239–240), 8 P (224–226,228–229,231,234,238), 1 B (236).** De los 11 V, 3 son documentales (230,239,240) y 8 funcionales en alcance probado. Acumulado fases 3–11, 051–240: **101 V / 75 P / 14 B = 190 requisitos** (90/67/13 anteriores + 11/8/1 de esta fase). No usar 190 como total de comprobaciones de módulo 2 ni extrapolar a 001–050 o 241–250. La matriz literal original no cambia.

## 4. Reservas y condiciones de promoción

- **R11-A (199 P,225 P,229 P):** índice documental con ancestro oculto, riesgo de salida vacía también para informe que comparte ruta por inspección. No se midió su PDF/papel efectivo. Tras autorización de remediación, aislar área imprimible/estilos, verificar ambos contenidos visibles, PDF con texto cuando herramienta disponible, ausencia de identificadores introducidos automáticamente, aislamiento de formulario, limpieza y revocación, errores simulados y conservación. Sustituir contrato de caracterización por criterio de éxito sólo tras corrección. No confundir verde actual con reparación.
- **R11-B (236 B):** implementar en candidato separado/autorizado un historial técnico local protegido y minimizado; catálogo enumerado, política de retención y protección, acceso, ausencia de credenciales/datos sacramentales, tratamiento predesbloqueo y límites de reloj/rollback/borrado. Verificar transiciones, fallo, bloqueo, restauración, cambio de credencial y eliminación lógica sin prometer inmutabilidad/identidad ni incorporar telemetría.
- **R11-C (224–231):** cerrar concurrencia/limpieza asociada a 139, avisos contextuales PDF, tratamiento CSV con contrato de destino y validación específica de clientes autorizados (datos ficticios), fidelidad real de salidas y panel veraz de cobertura, respaldo generado vs verificado y ausencia/disponibilidad de recuperación. Mantener políticas de custodia y no alterar originales ni plantillas sin autorización.
- **R11-D (234,238–240):** no activar recuperación experimental, resolver bloqueos previos de integración y almacenamiento; ampliar evidencia de entrega/red en alcance autorizado, adoptar orientaciones de privacidad/minimización/retención por autoridad institucional antes de uso real. No transformar V documental en cumplimiento legal, certificación de red o autorización de explotación.

Bloqueos de 051–240: 066,091,096,107,118,119,120,124,125,127,130,139,178 y **236** (14). 069 P, 199 P y F19 bloqueada; R11-A condición de promoción adicional, no un decimoquinto requisito B. Permanecen las reservas de fases 3–10, incluida R9-A–D y R10-A–D, cadena de suministro/dependencias/entrega (avisos, versiones y huellas), F17 trazabilidad parcial y F19 no ejecutada. No levantar ni reclasificar bloqueos por la aceptación de cierre condicionado. Resolver requisitos críticos/altos y condiciones de promoción con autorización separada y evidencia verificable antes de aprobar M2. El candidato V2 congelado no se libera, integra ni migra en este cierre.

## 5. Próxima fase propuesta (sujeta a aceptación expresa)

Fase 12: validación final, trazabilidad de las 250 comprobaciones, riesgos y propuesta de decisión (241–250). Plan preliminar, no ejecutado aún:

| Intervención | Requisitos | Alcance propuesto |
|---|---|---|
| P12.1 | 241–242 | Conservar matriz literal; consolidar evidencia individual, resultado esperado, método y estado de los 250, recuperar 001–050 y comprobar referencias. Distinguir V funcional/documental, P, B, no aplicable con justificación y faltantes; no inferir estados. |
| P12.2 | 243–246 | Reconciliar literalmente las 254 pruebas M1 con suite actual, modificaciones y extras; pruebas de seguridad/criptografía, Chromium CI, negativas, manipulación/concurrencia/interrupción; reutilizar logs y sólo añadir ensayos diferenciales justificados. |
| P12.3 | 247–248 | Inventario de bloqueos y vulnerabilidades, severidad/evidencia, condiciones y plan de remediación; documentar riesgos, límites y exclusiones. No declarar resueltas vulnerabilidades ni aprobar si quedan pendientes. No remediar de oficio el congelado. |
| P12.4 | 249 | Consolidar F01–F18, F19 bloqueada, D07/E05 diferenciados, Windows/Chrome y Android fuera de alcance; verificar evidencia disponible y lagunas, sin repetir campaña física ni solicitar secretos. |
| P12.5 | 250 | Informe definitivo, verificación de condiciones y recomendación de aprobar sólo si satisfechas o mantener módulo no aprobado con plan y decisiones pendientes. Solicitar ratificación del titular, no presuponerla. |

Se recomienda **cierre condicionado de la fase 11 exclusivamente como auditoría completada**, conservando defectos, requisitos parciales, bloqueos y limitaciones. Se solicita aceptación explícita «Acepto el cierre condicionado de la fase 11. Continuemos con la fase 12.» Sólo entonces abrir fase 12 con su alcance de auditoría. No implica aprobación integral de M2, remediación, uso real, correlativos, migración principal, fusión ni publicación. El commit exclusivamente documental disparará CI ordinario; verificar su resultado al siguiente corte sin anticipar éxito. No nuevas pruebas manuales para este cierre.

## 6. Ratificación del titular y apertura de fase 12

26/12/2026, El Salvador. El titular declara expresamente: «Acepto el cierre condicionado de la fase 11. Continuemos con la fase 12.» Se registra la aceptación de conclusión de auditoría, no de remediación, levantamiento de reservas ni promoción. [CI #453](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52046944348) del commit de cierre a8e3451, job 160928687132, success; logs directos cotejados al abrir: 68 lógica + 144 formularios + 269 Playwright = **481/481**. P112_DA_PRINT_LIMITATION sigue functionalDefect:true y P112_PRINT_BOUNDARY sigue documentIndexPrintable:false/pdfText:unavailable. No modifica R11-A/R11-B ni dictamen del cierre. Se abre [fase 12](fase-12.md) exclusivamente de auditoría, sin uso real, correlativos, migración principal, fusión o publicación. No constituye aprobación integral de M2.
