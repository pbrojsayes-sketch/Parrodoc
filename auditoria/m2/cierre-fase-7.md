# P7.6 — Dictamen técnico de cierre condicionado RC1 M2 fase 7
Fecha local: 22/12/2026, El Salvador. Rama `rc1-m2-seguridad`, corte evaluado `d51b3126961965cea7e88b5cce5b9536aceb5977`.

**Dictamen:** favorable al cierre de las seis intervenciones de auditoría de fase 7, condicionado a aceptación expresa del titular. No equivale a aprobar todos los requisitos de seguridad ni a autorizar integración, activación, migración, emisión de documentación real o producción. La evidencia de esta fase es automatizada con datos ficticios; no hay nuevas ratificaciones físicas. Mantener V2, D07, E05, E06 y ambos módulos experimentales sin integración.

## 1. Evidencia verificable

| Intervención | CI push | Pruebas y alcance |
|---|---|---|
| P7.1 | [51102933682](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51102933682) | 443/443 (68+144+231), job 157802665602: 20/20 modelos, marcadores individuales, cifrado, vistas, recuperación, respaldo y cierre completo. |
| P7.2 | [51104826277](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51104826277) | 446/446 (68+144+234), job 157809301206: lectores V2, 14 anomalías administrativas aceptadas sin cambio, 19 casos para revisión por el diagnóstico aislado, brecha transversal de bloqueo pendiente. |
| P7.3 | [51106225730](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51106225730) | 447/447 (68+144+235), job 157814230824: cinco familias, seis revisiones y seis expediciones ficticias, copia exacta y versiones independientes, sin imprimir/descargar. |
| P7.4 | [51107667114](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51107667114) | 449/449 (68+144+237), job 157819297721: dos solicitudes, una anulación, 11 anomalías rechazadas y cuatro casos aceptados por lectores; dos incoherencias cronológicas e identidad solo declarada. |
| P7.5 | [51109561713](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51109561713) | 452/452 (68+144+240), job 157825980624, success: tres pruebas P7.5.1/2/3 en 1.8/2.0/2.1 s; inalterabilidad ordinaria, cambio de bytes, rollback genuino, siete rechazos de respaldo y conservación exacta. |

No sumar las ejecuciones: cada una incluye regresión precedente. Desde línea base P6.6 **440** pruebas hasta el corte P7.5 **452**, incremento de 12 Playwright específicas. Primer CI P7.1 [50320111855](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/50320111855) dejó 442/443 por una aserción rígida sobre un resultado lógico no booleano: se ajustó solo el ensayo y el conjunto completo fue probado después. PASS de caracterización demuestra comportamiento observado, no implica corrección de la brecha.

### 1.1 Conservación verificada

Comparaciones Git entre el corte y los candidatos V2 `c22bebe5f57dd716e31cfc1e964ee11e71a47faf`, D07 `8734630c1a248d9fa9436d34af2022890b82df1b`, E05 `38979b566b0098af346603c37979ed01e2ece8ba`, E06 `5822e49b06944eb75a6b5f989a4c815871c36b5d`, P6.3 `b7bc028b6d1d3655576ebbd13e42f8fafe5337c2`: todos son antecesores y no se observan cambios en recursos funcionales propios de los candidatos desde su corte. Comparación desde P6.6 documental `817ca164ae3c3b82b340bbff53a239d7a57a4bde`: cinco rutas de auditoría (cierre-fase-6.md, fase-6.md, fase-7.md, seguridad.spec.cjs, diagnostico-documental-p72.js), ninguna ruta de aplicación. Verificación directa de blobs en el corte:

| Ruta | Blob SHA-1 Git |
|---|---|
| `index.html` | `9dcab42825ad59fa7fa519b482cb986fb1cffd48` |
| `sw.js` | `877d02af265a08be00c037a1c9096d33be94bc1b` |
| `manifest.webmanifest` | `1ccd9a9e9ea138071c3aeda76606fd41a6438ff1` |
| `icon.svg` | `dc2784a2c0d850f92d5bdd69b926d15ecceb70cc` |
| `auditoria/m2/validacion-foto-p63.js` | `bf94bb0045fef53b51b03287ea105f9047db9bd7` |
| `auditoria/m2/diagnostico-documental-p72.js` | `308c0a73cc5a96ccc2a89098aec152ee496711c3` |
| `auditoria/m2/transaccion-e06.js` | `7909aecd5dc9ea2a9094e478f1662f7fdd1b257a` |
| `auditoria/m2/compatibilidad-e06.js` | `31d4dc6cb90c807dc50f60ec9dd0e4eabbb4b499` |
| `auditoria/m2/nucleo-e05.js` | `907a7931eafffbb8e9bee20f5e08bfe38305b735` |

Los cuatro blobs de V2 coinciden con el congelamiento previo. Los cinco blobs de núcleos/diagnósticos E05, E06, P6.3, P7.2 coinciden también con sus cortes respectivos. P7.2 aislado desde `dd1742cee32288348737e7d048c91529b0d01c39`. Huella de blob Git sirve aquí para comprobar igualdad de recursos versionados, no como mecanismo de autenticación de documentos parroquiales. Matriz literal aprobada se conserva intacta.

### 1.2 Brechas comprobadas que condicionan el dictamen

- P7.2: los lectores V2 JSON/PDOC admiten exactamente 14 anomalías administrativas actuales/históricas auténticas de fecha, campos requeridos, identificaciones/opciones y tipo de campo histórico. El diagnóstico apartado de V2 cubre 24 modelos, 25 filas de fixture elegibles y 19 para revisión, devuelve códigos sin marcadores y no modifica el origen. Límites de tamaño y clasificación experimentales, no criterios de borrado o descarte.
- P7.2.3: durante `pendingLock` el formulario está oculto, índice y consulta administrativa permanecen temporalmente en sesión previa, resultados ocultos reaparecen con evento sintético y guardia criptográfica y exportaciones deniegan; tras cierre completo no se conservan resultados en rutas inspeccionadas. 139 B sigue bloqueando promoción, no se acredita acceso ordinario sin sesión previa ni escritura tras bloqueo.
- P7.4: lector acepta evento de reimpresión posterior a anulación y anulación anterior a expedición. Responsable declarado es dato textual, no firma ni identificación verificada de la persona. Una solicitud registrada no acredita impresión o descarga efectiva. Autorizar anulación local no invalida copias externas.
- P7.5: P75_READONLY_HISTORY_EVIDENCE: copia histórica de solo lectura, guardado ordinario y expedición de borrador denegados, apertura del origen vigente, archivo y copia exactos; P75_HISTORY_ROLLBACK_CHARACTERIZATION: ciphertext alterado rechazado, cambio activo detectado, versión anterior auténtica aceptada en nueva sesión con anulación posterior ausente, huella comparada detecta diferencia y último fixture recuperado; P75_HISTORICAL_BACKUP_INTEGRITY: 2 rechazos JSON + 5 PDOC, copias anterior y última genuinas exactas sin restauración e inventario exacto. No establece garantía de anticopia/rollback, no se usa anclaje real de producción.

## 2. Matriz individual 141–160

Requisitos literales de [matriz-250.md](matriz-250.md), evidencias detalladas en [fase-7.md](fase-7.md). V = verificado en alcance auditado, no garantía universal; P = parcial, falta cobertura o remediación para uso integral; B = bloqueado por brecha demostrada o riesgo de pérdida en flujo afectado. El 150 acredita realización de la prueba individual, no que todo acceso posible a cada modelo sea confidencial. El 160 es documentación de límites, no una supuesta solución al rollback. La protección integral de todos los modelos sigue condicionada (139 B preexistente y diagnóstico no integrado). No duplicar el mismo bloqueo transversal como si fueran veinte brechas independientes.

| Nº | Requisito literal | Estado | Evidencia, límite y acción |
|---|---|---|---|
| 141 | Proteger las constancias de charlas prebautismales. | P | P7.1, grupo 5, alta/lectura y respaldo exactos; P7.3, corrección y copia independiente de charla; P7.2, lectura acepta identificación inválida y rol desconocido. Falta diagnóstico integrado y guardia 139. |
| 142 | Proteger las delegaciones matrimoniales. | P | P7.1, grupo 5; P7.3 corrección de testigo y expedición ficticia; P7.2 admite fecha incoherente y testigo obligatorio vacío desde respaldo. Separar inconsistencias de legado sin alterar originales; 139. |
| 143 | Proteger los permisos de bautismo. | P | P7.1, grupo 5; P7.3 permiso de bautismo con corrección y expedición; P7.2 admite responsables obligatorios vacíos. Falta validación de recuperación y 139. |
| 144 | Proteger los permisos de confirmación. | P | P7.1 alta y lectura individual; P7.2 admite opción de preparación desconocida. No se han probado individualmente todas las rutas históricas; 139. |
| 145 | Proteger las licencias matrimoniales. | P | P7.1 alta real y lectura individual, incluido valor lógico de generalValid; P7.2 admite cónyuge vacío. No se modifica plantilla ni se deduce validez canónica; falta diagnóstico y guardia. |
| 146 | Proteger las ocho modalidades de cartas y correspondencia. | P | P7.1 ocho modalidades 8/8, texto/ID de muestra y contacto conservados; P7.2 admite cuerpo vacío, fecha ausente y tipo histórico inválido; P7.3 historia de carta oficial. No extrapolar a toda ruta de recuperación; 139. |
| 147 | Proteger las siete modalidades de constancias. | P | P7.1 constancias 7/7; P7.2 detecta casos de verificación, finalización y fecha de exequias incoherentes y texto libre vacío; P7.3 constancia libre y P7.4 testigo independiente. Aún sin validación semántica integrada y 139. |
| 148 | Proteger identificaciones personales y datos de contacto. | P | P7.1 identifica marcador por modelo, datos ficticios de identificación personal, contrayente/testigos e institución, correo reservado en texto libre. P7.2 admite identificador DUI de formato inválido; no todo contacto dispone de campo propio, no se acredita privacidad universal ni se resuelve 139. |
| 149 | Proteger los textos libres y las observaciones administrativas. | P | P7.1 preserva texto interno, Unicode, salto y markup inerte; P7.3–4 preservan motivos/observaciones en historias. P7.2 acepta cuerpo vacío y antecedente inválido; v() puede recortar extremos, 139 sigue B. Sin afirmar literalidad byte a byte de una fuente externa. |
| 150 | Verificar individualmente la confidencialidad de los 20 modelos administrativos. | V | P7.1 20/20 modelos con marcador diferenciado y comparación de campos originales en persistencia, JSON/PDOC, rechazo de clave ajena, ausencia de marcadores en inventario, caché, errores inspeccionados y bloqueo completo. Es verificación individual de los ensayos definidos, no certificación de confidencialidad absoluta: P7.2 revela consulta administrativa oculta durante pendingLock. No promover mientras 139 B. |
| 151 | Cifrar las revisiones históricas de los registros. | V | E02/P6.4.2 y P7.3: revisiones exactas cifradas junto al registro, instantánea previa y datos anteriores persistidos, relectura JSON/PDOC y ausencia de marcadores. Solo historias del flujo ensayado; integridad semántica de recuperación separada (P7.2). |
| 152 | Proteger los motivos y justificaciones de las correcciones. | P | P7.3 seis motivos privados sobre cinco familias; autenticación de corrección, cancelación/rechazo sin escritura, comparación histórica, prueba de cifrado y cierre completo. P7.2 y 139 limitan confidencialidad de consultas antes de concluir revocación; no prueba de todos los motivos ni de toda salida. |
| 153 | Proteger los documentos expedidos. | P | P7.3 seis expediciones ficticias, árboles y datos exactos, cifrado histórico y lectura de respaldos; P7.4 anulación y solicitudes protegidas; P7.5 verifica límites de alteración/rollback. Las copias externas no se invalidan y el contenido no acredita identidad o validez canónica; no se autorizó emisión real. |
| 154 | Conservar las copias históricas independientes del registro vigente. | V | P7.3 carta con dos expediciones v1/v2 conservadas incluso tras v3, firmante declarado e institución congelados por copia, árboles y datos exactos, P7.4–5 conservación y lectura ordinaria. Independencia funcional de copias, no inmutabilidad absoluta ni garantía frente a reversiones externas. |
| 155 | Proteger el historial de solicitudes de reimpresión. | P | P7.4.1 dos solicitudes (imprimir/PDF) en sesión activa, cancelación y motivo insuficiente denegados, copia y reimpresiones conservadas luego de anular, cifrado y consulta. P7.4.2 lector acepta solicitud cronológicamente posterior a la anulación; el registro de solicitud no acredita impresión física ni identificación del solicitante. 139. |
| 156 | Proteger el historial de anulaciones. | P | P7.4.1 contraseña válida, aceptación y justificaciones obligatorias; cancelación y clave incorrecta sin escritura; nueva solicitud sobre copia anulada denegada; historial y responsable conservados. P7.4.2 lector acepta anulación anterior a expedición; P7.5 caracteriza reversión genuina a estado anterior. No promover restauración sin revisión cronológica. |
| 157 | Proteger la identidad declarada de los responsables. | P | P7.4 responsable declarado y justificación conservados tras cifrado/reapertura, consulta y bloqueo completo; P7.3 distingue firmantes de versiones. La contraseña prueba posesión de credencial, no vínculo de identidad; el lector acepta otro nombre declarado. Proteger el dato textual sin pretender identidad autenticada, y resolver 139 y criterios de procedencia. |
| 158 | Detectar alteraciones externas del contenido cifrado. | V | E02 y P7.5.2/3: ciphertext de historia poblada alterado, JSON alterado/truncado, PDOC alterado/reordenado/truncado/con datos adicionales/bloque de otro archivo rechazados; cambio concurrente observado. No incluye detección de versiones anteriores auténticas o recifrado por poseedor de clave. |
| 159 | Impedir modificaciones ordinarias de las copias históricas desde la interfaz. | V | P7.3 corrección no altera expediciones; P7.4 conserva copia anulada; P7.5.1 interfaz histórica sin edición, ruta de origen abre registro vigente, guardado ordinario y expedición de borrador sin archivar denegados, historial y archivo de expediciones intactos. Alcance UI ordinaria, no código externo. |
| 160 | Documentar los límites de inmutabilidad, autenticidad y detección de restauraciones de versiones antiguas en un archivo local. | V | P7.5.2/3 y documentación: cambio activo detectado, versión anterior genuina aceptada al abrir nueva sesión; ambos respaldos genuinos verificables sin restaurar, diferencia detectable con referencia SHA-256 externa a la base en ensayo. Referencia no integrada, reemplazable junto al archivo no garantiza frescura; no demuestra identidad, autenticidad canónica ni validez temporal. |

**Balance P7.6: 6 V (150,151,154,158,159,160), 14 P (141–149,152,153,155–157), 0 B nuevos. Total 20.** Acumulado auditado fases 3–7 (051–160), sobre el dictamen previo 49 V/29 P/12 B del tramo 051–140: **55 V / 43 P / 12 B**, total 110. No extrapolar a 250 requisitos ni contar F19 como requisito adicional. Persisten bloqueos 066,091,096,107,118,119,120,124,125,127,130,139; 069 P, F19 bloqueada. No reclasificación retroactiva, no declaración de aptitud productiva. No hay bloqueo nuevo numerado en 141–160 porque los límites de restauración y revocación impiden completitud de protección de los ítems P y se conservan como puertas obligatorias, no porque se hayan resuelto.

## 3. Puertas prioritarias para futuras mejoras

- **R7-A (139 transversal):** guardia común de lectura, sesión/generación, bloqueo pendiente y escritura; invalidar callbacks, consultas, filtros, encabezados y resultados durante la revocación sin afectar atomicidad. Verificación de no repoblación oculta con fixture, incluido archivo/índice, historial, ficha integral y administración. No cambiar V2 congelado.
- **R7-B (141–149, 152–153):** enlazar diagnóstico semántico no destructivo de modelos y versiones actuales/históricas a una estrategia de revisión explícita en candidato separado; preservar respaldo auténtico de origen y procedencia E06, mantener historiales anómalos sin modificar, modernizar, eliminar ni sustituir silenciosamente. Integrar también puertas R6-A/B/C y otros pendientes de fase 6 antes de promoción.
- **R7-C (155–157):** revisar reglas de cronología, asociación entre copias, solicitudes/anulaciones, límites de reloj del dispositivo y autorización. Separar firma/identidad declarada de autenticación individual, copia emitida de solicitud de reimpresión. No invalidar externamente un documento ni remediar historias sin decisión expresa.
- **R7-D (158–160):** bajo modo local autónomo, no prometer detección universal de replay. Diseñar y comprobar solo en entorno aislado referencia de última versión custodiada fuera del almacenamiento compartido, autenticada, versionada y que documente restauraciones autorizadas. Huella detecta diferencias con una referencia confiable, no certifica identidad, procedencia o completitud; si falta o discrepa, conservar estados y revisar, no restaurar ni borrar automáticamente. [RFC 5116 §1.2](https://www.rfc-editor.org/rfc/rfc5116#section-1.2) separa AEAD de prevención de replay y [NIST SP 800-38D](https://csrc.nist.gov/pubs/sp/800/38/d/final) describe GCM.
- **Puertas 066/091/096/107/118/119/120/F19** y R6 restantes no desaparecen. No promover el archivo principal, no limpiar residuos reales, no activar correlativos.

## 4. Recomendación de continuidad: fase 8 (161–180), solo después de aceptación

Doble frente **seguridad de respaldos y restauración**. Reutilizar E02/E03/E06, P6.1/P6.3 y P7.2–5; auditar únicamente brechas que no estén cubiertas, evitando repetir validación física. Plan propuesto:

| Intervención | Requisitos | Entregable de auditoría |
|---|---|---|
| P8.1 | 161–165 | Matriz de formatos, categorías y campos/metadatos, límites e invariantes; reusar respaldo autenticado y caracterización de lectores sin declararlos semánticamente completos. |
| P8.2 | 166–170 | Contraseñas de respaldos, verificación sin aplicar, registro/recordatorio local de última generación, custodia externa y vigencia de credenciales; no afirmar existencia de copia física. |
| P8.3 | 171–176 | Autorización adicional, estructura y diagnósticos de registros, fotos, configuración e historiales, respaldo preventivo y puertas de revisión; origen preservado y restauración real prohibida. |
| P8.4 | 177–178 | Recuperación transaccional y marcadores manipulados (107/118/119/120, 139/F19); reproducir evidencia existente solo si falta control específico, propuesta experimental aislada, no sustituir V2. |
| P8.5 | 179–180 | Interrupción, repetición, concurrencia, recuperación y garantía de no pérdida en fixtures/entorno descartable; documentar límites y bloqueos, no extrapolar a todo entorno físico. |
| P8.6 | 161–180 | Dictamen individual, puertas, comparación congelada y recomendación siguiente. |

No requiere nueva campaña manual de P7.6. El CI del commit de documentación se ejecutará automáticamente; no se acredita antes de leer logs. **Se solicita aceptación expresa del cierre condicionado antes de abrir fase 8.** Sin datos reales, limpieza, migración principal, activación funcional, correlativos, fusión o publicación.


## 5. Aceptación expresa y apertura de fase 8

22/12/2026, El Salvador. Titular: «Acepto el cierre condicionado de la fase 7. Continuemos con la fase 8.»

Regresión del cierre documental P7.6, commit `901ce07bf47e886a55743f2f01ad9213aa87dab4`: [CI 51111361549](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51111361549), job 157832265362, resultado satisfactorio leído en registro: 68 pruebas de lógica, 144 de formularios y 240 Playwright (452/452). No nuevas pruebas físicas. Se acepta el dictamen sin eliminar condiciones ni bloqueos, y se autoriza abrir exclusivamente la auditoría de fase 8 de acuerdo con el plan de §4. No autoriza modificar candidatos funcionales, operar con datos reales, integrar, migrar, limpiar, activar, fusionar ni publicar.
