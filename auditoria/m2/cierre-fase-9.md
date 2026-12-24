# P9.6 — Dictamen técnico de cierre condicionado RC1 M2 fase 9
Fecha local: 24/12/2026, El Salvador. Rama `rc1-m2-seguridad`; corte evaluado `70892155440ff1aaf68b4993ff198f1151e77823`.

**Dictamen:** favorable al cierre de las intervenciones de auditoría de fase 9, condicionado a aceptación expresa del titular. No favorable a promoción ni integración de CSP/no autorización de publicación o uso de datos reales. Permanecen limitaciones de protocolos y fidelidad de recaptura/impresión, controles CSP sólo experimentales y trece bloqueos vigentes de fases previas. No se incorpora un bloqueo nuevo a la matriz por esta fase: las brechas indicadas se mantienen parciales y condicionan promoción. Las pruebas son automatizadas con fixtures; no nueva validación física.

## 1. Evidencia verificable

| Intervención | CI push | Evidencia |
|---|---|---|
| P9.1 | [51473491139](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51473491139) | 464/464 (68+144+252) job 159068307527; 40/40 blobs verificados localmente y revisión léxica. |
| P9.2 | [51601772461](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51601772461) | 467/467 (68+144+255) job 159492038380; literalidad, árbol desconectado y validación estructural de respaldos. |
| P9.3 | [51602650547](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51602650547) | 468/470 parcial (job 159494965434, failure); dos ensayos de UI con selector obsoleto. Corrección y verificación posterior en P9.4 y rectificación. |
| P9.4 | [51605280742](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51605280742) | 470/473 parcial (job 159503744188, failure): dos discrepancias issueTree/white-space y un timeout de formularios; P94_SCRIPT_STYLE y P94_FRAME_ANCESTORS PASS. |
| P9.3/P9.4 rectificación | [51607093459](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51607093459) | 473/473 (68+144+261), job 159509829926; todos los ensayos corregidos sin modificar V2, discrepancia de recaptura registrada. |
| P9.5 | [51609349847](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51609349847) | **476/476 (68+144+264)**, job 159517447062, success; casos P95_OFFLINE_RASTERS_BACKUPS y ambas variantes P95_PRINT_STYLES confirmados. |

Desde P8.6 (464/464) hasta P9.5 (476/476), doce pruebas Playwright nuevas; no sumar ejecuciones completas. Logs 68 lógica, 144 formularios y 264 Playwright satisfactorios, no sólo estado verde. Resultados precisos P9.5: cabecera cacheada exacta tras recarga offline, archivo reapertura exacta, PNG de logo/foto decodificados, JSON/PDOC descargados y releídos exactos, violaciones style-src-attr y script-src-attr. Índice/informe: con static-hashes pageRule false; page-hashes pageRule true, size letter landscape y letter portrait; dos previsualizaciones autorizadas y dos llamadas stub, limpieza y payload inalterado por caso. physicalPrint/actualPDF false. P93 en JSON y PDOC: white-space declarado/efectivo pre-wrap, CSSOM enumera white-space-collapse y text-wrap-mode, captureWhiteSpace null, captureExact false. No ocultar este hallazgo por el PASS de caracterización. Ver [fase-9.md](fase-9.md) §§1–5; el inventario no certifica todas las vulnerabilidades ni inocuidad de código comprometido.

### 1.1 Conservación de candidatos

[Comparación de la apertura con el corte](https://github.com/pbrojsayes-sketch/Parrodoc/compare/5fd5216f1d424dab8e9e189bb7c7de0f311747a6...70892155440ff1aaf68b4993ff198f1151e77823): seis commits, ahead 6/behind 0, siete rutas, todas en auditoria/m2 (cierre-fase-8.md, compatibilidad-csp-p95.cjs, fase-9.md, inventario-superficies-p91.cjs/json, politica-csp-p94.cjs, seguridad.spec.cjs). Cero recursos funcionales o workflows modificados. Se contrastaron directamente veinte blobs en apertura y corte:

| Ruta | Blob Git idéntico | Estado |
|---|---|---|
| index.html | 9dcab42825ad59fa7fa519b482cb986fb1cffd48 | Coincide |
| sw.js | 877d02af265a08be00c037a1c9096d33be94bc1b | Coincide |
| manifest.webmanifest | 1ccd9a9e9ea138071c3aeda76606fd41a6438ff1 | Coincide |
| icon.svg | dc2784a2c0d850f92d5bdd69b926d15ecceb70cc | Coincide |
| auditoria/m2/validacion-foto-p63.js | bf94bb0045fef53b51b03287ea105f9047db9bd7 | Coincide |
| auditoria/m2/diagnostico-documental-p72.js | 308c0a73cc5a96ccc2a89098aec152ee496711c3 | Coincide |
| auditoria/m2/transaccion-e06.js | 7909aecd5dc9ea2a9094e478f1662f7fdd1b257a | Coincide |
| auditoria/m2/compatibilidad-e06.js | 31d4dc6cb90c807dc50f60ec9dd0e4eabbb4b499 | Coincide |
| auditoria/m2/nucleo-e05.js | 907a7931eafffbb8e9bee20f5e08bfe38305b735 | Coincide |
| auditoria/m2/diagnostico-marcador-p84.js | 463f1e77c8bb8d9bd83afd76f236effa37d31b02 | Coincide |
| auditoria/m2/matriz-250.md | 5f6769f06c6f4b946a8fe896a18888fd66a822d0 | Coincide |
| auditoria/m2/laboratorio-d07.html | d347eda8720d0435ffc1ac3da68fc6a5eb9b2b77 | Coincide |
| auditoria/m2/respaldo-experimental-d07.js | 67d3b8398a724dcb16afd4a2a272c92dc9c1fa02 | Coincide |
| auditoria/m2/interfaz-experimental-d07.js | 998d092ac07b54fbae07730728c425c1322f6051 | Coincide |
| auditoria/m2/lanzador-d07.py | 666ad192105ca0d040311abbaa5427313a379b5c | Coincide |
| auditoria/m2/lanzador-e05.py | 7788de1a201b271a2fc377c344a8d478f1a6c536 | Coincide |
| auditoria/m2/laboratorio-e05.html | 50a09482ef3e39fa276a8375b0d6db80966cc35a | Coincide |
| auditoria/m2/interfaz-e05.js | 1d4c00f0d96e2365047ae9cc663bafdfb80cac22 | Coincide |
| auditoria/m2/laboratorio-e05.css | 16ff92f295bee79baab466a1def0318486e0c672 | Coincide |
| .github/workflows/rc1-audit.yml | 040f8cd33fd663b967ca70faa47917132fb0a9f3 | Coincide |

Matriz literal preservada. La igualdad del código no prueba la seguridad de los datos ni cambia el dictamen previo V2/D07/E05/E06/P6.3/P7.2/P84. Política experimental no integrada; no se activó en el archivo habitual ni se publicó.

## 2. Matriz individual 181–200

Requisitos literales de [matriz-250.md](matriz-250.md). V = verificado dentro de alcance auditado; P = parcial (cobertura o remediación pendiente); B = bloqueo por brecha demostrada o riesgo crítico en flujo afectado. Verificación de auditoría, ensayo o evaluación no significa garantía universal; los requisitos de restricción efectiva en entrega V2 no se dan por verificados sólo porque la cabecera experimental haya bloqueado una operación. Se conservan estados iniciales de la matriz literal, y se añaden estados de auditoría sólo en este dictamen.

| Nº | Requisito literal | Estado | Evidencia, límite y acción |
|---|---|---|---|
| 181 | Auditar todos los usos de `innerHTML`. | V | P9.1 §1.2: dos lecturas innerHTML en V2 y una en prueba; sin escritura observada en los 40 recursos del corte. Inventario léxico y revisión contextual, no prueba AST ni ausencia universal de sinks. |
| 182 | Auditar todos los usos de `insertAdjacentHTML`. | V | P9.1 §1.2: cero referencias directas a insertAdjacentHTML en 40 recursos; revisión de APIs equivalentes y cadenas; no excluye referencias construidas indirectamente. |
| 183 | Auditar los usos de `eval`, `Function` y mecanismos equivalentes. | V | P9.1 §1.2: cero eval/Function directos en V2; diez Function en utilidades de prueba Node sobre código versionado y temporizadores por callback. P94_SCRIPT_STYLE rechaza Function en laboratorio; no inferir garantía para toda ejecución ni confianza de dependencias. |
| 184 | Revisar la construcción dinámica de elementos y atributos. | V | P9.1 §1.3: construcción de nodos, propiedades URL, eventos, atributos, CSS y issueNode revisados; P9.2/3 contrastan allowlist, texto y destinos activos. Alcance del inventario auditado, no afirmación universal. |
| 185 | Verificar el tratamiento seguro de caracteres especiales. | V | P92_LITERAL_UI: dos modelos, Unicode combinado, NBSP, espacios, símbolos, entidad y salto de línea, persistencia y vista previa literales. Reutiliza P6.4/P7.1 (24 modelos); V restricta a rutas y fixtures comprobados. |
| 186 | Probar entradas que contengan etiquetas HTML maliciosas. | V | P92_LITERAL_UI y P92_DETACHED_TREE: texto con etiquetas inerte y once etiquetas no autorizadas rechazadas; P93 confirma lectores y representaciones. Sin ejecución intencional ni cobertura exhaustiva. |
| 187 | Probar atributos de eventos y scripts maliciosos. | V | P92_DETACHED_TREE / P93_RESTORED_VIEWS: atributos extra ignorados, cero nodos/eventos inyectados y testigo cero en rutas ensayadas; cinco estilos rechazados en árbol. No equivale a protección frente a código de origen confiable comprometido. |
| 188 | Rechazar direcciones y protocolos ejecutables no autorizados. | P | P92_PROTOCOL_SCHEMA: nueve pares de fuentes rechazados y P92_DETACHED_TREE nueve protocolos negados, cero asignaciones imprevistas; P93 rechaza árbol con protocolo no autorizado. Pero validación por prefijo no acredita decodificación ni todos los destinos: logo admite base64 inválido, ambos admiten raster no decodificable; CSP de destino sólo experimental y diagnóstico P6.3 separado. No se demostró ejecución del raster inválido; mantener 175/178 y alcance restringido. |
| 189 | Probar contenido malicioso introducido mediante respaldos importados. | V | P93_AUTHENTICATED_READERS: diez verificaciones JSON/PDOC autenticadas, dos positivas y ocho negativas sin restaurar; P93_RESTORED_VIEWS prueba restauración ficticia exacta en ambos formatos con preventivo. Verificar no implica confiar en contenido semántico ni aprobar todos los respaldos. |
| 190 | Verificar que las vistas previas, búsquedas y documentos no ejecuten código introducido por el usuario. | V | P93_RESTORED_VIEWS ambos formatos: partida y carta, búsqueda, Ficha integral, vista previa actual, historial, archivo de expedidos y papel histórico, texto exacto, cero testigo, nodos/atributos inyectados o impresiones; no afirmar ausencia universal de ejecución. Omisión white-space de recaptura se distingue y se conserva en 199; no afecta al resultado de inercia observado. |
| 191 | Diseñar una política CSP compatible con ParroDoc. | P | P9.4 política documentada; P9.5 hashes estáticos sobre V2 inmutable y variante page-hashes prueban funciones seleccionadas. Atributos inline bloqueados, recaptura y equivalencia visual pendientes; no política compatible integral ni activa en producción. |
| 192 | Restringir los orígenes autorizados de scripts. | P | P94_SCRIPT_STYLE niega segundo origen, inline, handler y Function con control positivo. P95 usa hash de script estático y worker policy separada, app local funciona. Sin cabecera activa en entrega habitual ni verificación del host real. |
| 193 | Restringir las conexiones externas innecesarias. | P | P94_DESTINATIONS prueba fetch propio permitido/otro origen denegado, y P95 SW/caché offline sin violaciones connect-src. No certifica otros mecanismos de salida, ausencia universal de transmisión ni política activa en V2. |
| 194 | Restringir contenido incrustado no autorizado. | P | P94_DESTINATIONS niega iframe/object de los dos orígenes, cero peticiones; P95 raster legítimo permitido por img-src. CSP no valida MIME/decodificación y no está desplegada; restricciones de contenido incrustado sólo verificadas en cabecera de ensayo. |
| 195 | Revisar y reducir los scripts y estilos en línea cuando corresponda. | P | P9.4 §4.2: un script y un style estáticos, nueve atributos style y un onclick, 15 style.cssText y 1 style.setProperty (léxico); P95 hashes, bloqueo style-src-attr/script-src-attr y reglas @page permitidas selectivamente. No se extrajeron recursos ni reemplazaron atributos en V2 por congelamiento; refactor/compatibilidad visual pendiente. |
| 196 | Restringir el envío de formularios hacia destinos externos. | P | P94_DESTINATIONS: ambos envíos nativos bloqueados bajo form-action none, cero solicitudes y dos controles POST positivos. V2 no contiene form estático, laboratorios controlados; no se aplica cabecera en entrega habitual ni se garantiza todo destino. |
| 197 | Evaluar mecanismos de protección contra la inclusión de ParroDoc en marcos externos. | V | P94_FRAME_ANCESTORS: acceso directo permitido, marco sin política positivo, inclusión ajena bloqueada bajo cabecera; petición inicial puede llegar. Evaluación cumplida; meta no soporta frame-ancestors y protección real no instalada. |
| 198 | Comprobar compatibilidad con fotografías, logotipos y recursos locales. | V | P95_OFFLINE_RASTERS_BACKUPS: cuatro recursos exactos, cabecera en caché, SW y reapertura sin red, foto/logo 12×9 decodificados; descargas JSON/PDOC releídas exactas, carga sin cambios. Comprobación funcional de variante experimental en Chromium, no equivalencia visual ni garantía física de cualquier imagen. |
| 199 | Comprobar compatibilidad con la generación documental y la impresión. | P | P95_PRINT_STYLES: índice/informe y dos llamadas al stub por caso; static-hashes bloquea @page, page-hashes admite letter landscape y letter portrait; limpieza y contenido lógico exactos. Sin impresión física/PDF ni equivalencia visual. P93 muestra recaptura de white-space omitida; posible impacto en nuevas expediciones (issueCommit usa issueTree), requisito parcial y condición de promoción. |
| 200 | Documentar las limitaciones de las políticas de seguridad disponibles en GitHub Pages. | V | P9.5 §5.3: documentación GitHub Pages estático, antecedente de no personalización de cabeceras, W3C/MDN meta no equivalente a cabecera ni frame-ancestors/Report-Only; verificación del host concreto y decisión de alojamiento diferidas. Documentar cumplido, no certifica despliegue. |

**Balance P9.6: 12 V (181–187,189–190,197–198,200), 8 P (188,191–196,199), 0 B nuevos. Total 20.** Acumulado fases 3–9 (051–200): **81 V / 56 P / 13 B**, total 150, sobre 69 V/48 P/13 B del tramo 051–180. No se extrapola a los 250 ni se cuenta F19 como requisito adicional. Bloqueos vigentes: 066,091,096,107,118,119,120,124,125,127,130,139,178; 069 P, F19 bloqueada. No reclasificaciones anteriores. El defecto de proyección de estilo no acredita pérdida del texto ni ejecución de código; queda como parcial 199 con condición de promoción y requiere remediación/evidencia documental futura.

## 3. Prioridades de remediación para candidato futuro

- **R9-A / 188,175,178:** preservar original autenticado, diagnóstico separado; rechazo explícito de destinos no autorizados, validación estructural y decodificación raster de logo/foto antes de aplicar, límites de profundidad/tamaño y revisión de otros sinks. No interpretar anomalía de decodificación como ejecución de código ni corregir datos reales de oficio. Mantener protección activa, marcadores y residuos previos condicionados.
- **R9-B / 191–196:** definir política de entrega que permita efectivamente las rutas autorizadas sin unsafe-inline/unsafe-eval; estudiar externalización de estilos/handlers estáticos y hashes exactos de script/estilos (incluidos los dos @page), CSSOM y compatibilidad visual/impresión. Comprobar cabecera efectiva de documento y SW/caché con perfil descartable y actualización; meta temprana sólo parcial y no sustituye frame-ancestors. No elegir ni modificar alojamiento, dominio, SW o candidato sin autorización separada.
- **R9-C / 199:** preservar propiedades de CSSOM semánticamente equivalentes en nueva recaptura (white-space/longhands), mediante contrato de estilo explícito seguro y prueba de ida/vuelta de captura/reconstrucción en candidato autorizado. No editar árboles históricos persistidos, no normalizar por defecto datos existentes. Verificar por separado impresión/PDF ficticios y orientación, paginación y reproducción visual de los 24 modelos cuando corresponda; no repetir la prueba de respaldo ya verde. No elevar una impresión simulada a evidencia física.
- **R9-D / 139,178,066,091,096,107,118,119,120,124,125,127,130,F19:** prioridad anterior intacta, controles de sesión/persistencia, marcadores, revocación, límites de almacenamiento, custodia e interrupciones. No promover por total de éxitos automatizados ni por un control CSP. Integración futura exige resolver bloqueos y obtener evidencia física/entrega necesaria. No limpiar, fusionar, publicar, activar migración, incorporar correlativos ni realizar emisiones reales.

## 4. Recomendación de continuidad: fase 10 (201–220)

Abrir exclusivamente auditoría de **dependencias/cadena de suministro y service worker/funcionamiento autónomo**, tras aceptación expresa de este cierre. Reusar evidencia P9.1–5 y pruebas previas V2 y de Fase 8, y no repetir campañas manuales ni instalar recursos externos innecesarios. Propuesta:

| Intervención | Requisitos | Alcance de auditoría |
|---|---|---|
| P10.1 | 201–204 | Inventario de dependencias de producción/pruebas, versiones y fijación actuales, evaluación documental de vulnerabilidades en fuentes oficiales y corte exacto; no actualizar o ejecutar dependencias externas por defecto. |
| P10.2 | 205–208 | Recursos externos, integridad de distribución, referencias SHA de acciones y permisos mínimos; contrastar commits y workflows exclusivamente por lectura, diseñar remediación separada sin editar recursos funcionales/workflows. |
| P10.3 | 209–210 | Evaluación de exposición de secretos (sin devolver posibles valores, sólo ubicación/clase y estado), procedimiento controlado de actualizaciones, integridad y regresión; no eliminar historial ni alterar credenciales. |
| P10.4 | 211–216 | Auditar caché y alcance SW, confidencialidad, actualización, aislamiento de obsoletas y pestañas/versiones mixtas; perfiles descartables, sin limpiar cachés ni datos reales, sin modificar SW congelado. |
| P10.5 | 217–220 | Reutilizar pruebas offline válidas; ensayos diferenciales necesarios de desbloqueo/bloqueo y actualización, no sincronización externa y conservación de funciones/datos sintéticos. No repetir pruebas físicas ya efectuadas. |
| P10.6 | 201–220 | Dictamen individual, conservación de candidatos, límites, condiciones de cierre y propuesta siguiente. |

**Se solicita la aceptación expresa del cierre condicionado de la fase 9 antes de abrir fase 10.** No requiere nueva campaña manual. El CI del commit exclusivamente documental se ejecutará automáticamente: no afirmar resultado hasta contrastar logs. Continuación de auditoría no equivale a autorización de explotación productiva.

## 5. Aceptación del titular y apertura de fase 10

**24/12/2026, El Salvador:** el titular manifiesta: «Acepto el cierre condicionado de la fase 9. Continuemos con la fase 10.» Se registra aceptación expresa del dictamen condicionado (no cierre de riesgos, validación física nueva ni autorización de promoción). CI del cierre P9.6 [51611382953](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51611382953), job 159524242155: en curso al corte de apertura, sin anticipar conclusión. Se abre [fase 10](fase-10.md), exclusivamente en auditoría con reservas y congelamientos vigentes.
