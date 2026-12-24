# P8.6 — Dictamen técnico de cierre condicionado RC1 M2 fase 8
Fecha local: 23/12/2026, El Salvador. Rama `rc1-m2-seguridad`; corte evaluado `77fe14eeee79b41c5a41a79ef84f0c96798dc4b4`.

**Dictamen:** favorable al cierre de las intervenciones de auditoría de fase 8, condicionado a la aceptación expresa del titular. No favorable a promoción, activación o restauración de datos reales. Existe un bloqueo nuevo (178) por comportamiento inconsistente del marcador V2; las brechas previas no se reclasifican. Las pruebas de esta fase son automatizadas con fixtures, no una validación física nueva.

## 1. Evidencia verificable

| Intervención | CI push | Evidencia |
|---|---|---|
| P8.1 | [51113559707](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51113559707) | 455/455 (68+144+243), job 157840021431; 24 modelos, cuatro rutas, 29 bloques PDOC, 15 variantes autenticadas. |
| P8.2 | [51115108805](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51115108805) | 457/457 (68+144+245), job 157845471088; cuatro copias y credenciales originales tras rotación; fecha/custodia y política dispareja. |
| P8.3 | [51117050173](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51117050173) | 459/459 (68+144+247), job 157852407303; 24 combinaciones, 20 rechazos/4 aceptaciones, diagnósticos separados y preventivo exacto sin staging. |
| P8.4 | [51118559626](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51118559626) | 462/462 (68+144+250), job 157857726387; contraejemplos de recuperación entre almacenes y seis marcadores atípicos; diagnóstico aislado 22 casos, ninguna aplicación. |
| P8.5 | [51330862429](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51330862429) | **464/464 (68+144+252)**, job 158577420511, success; fallos interrumpidos, preservación del vigente, recuperación/repetición y concurrencia real de dos pestañas sobre datos sintéticos. |

Desde P7.6 (452/452) hasta P8.5 (464/464), 12 pruebas Playwright nuevas; no sumar las ejecuciones completas. Logs P85_FAILED_RESTORE_RETRY y P85_CONCURRENT_RESTORE confirmados. El PASS de una caracterización no acredita la corrección del defecto. Ver resultados y límites completos en [fase-8.md](fase-8.md).

### 1.1 Conservación de candidatos

Comparación entre apertura 901ce07bf47e886a55743f2f01ad9213aa87dab4 y corte P8.5: cinco commits, cuatro rutas (cierre-fase-7.md, diagnostico-marcador-p84.js, fase-8.md, seguridad.spec.cjs) dentro de auditoria/m2, ninguna ruta de aplicación. V2 c22bebe5f57dd716e31cfc1e964ee11e71a47faf, D07 8734630c1a248d9fa9436d34af2022890b82df1b, E05 38979b566b0098af346603c37979ed01e2ece8ba, E06 5822e49b06944eb75a6b5f989a4c815871c36b5d, P6.3 b7bc028b6d1d3655576ebbd13e42f8fafe5337c2 y P7.2 dd1742cee32288348737e7d048c91529b0d01c39 son antecesores (behind=0); sin cambios posteriores en recursos funcionales propios de los candidatos. Comparación de blobs contra referencias P7.6, corte P8.4 del diagnóstico P84 y matriz de apertura P8.1:

| Ruta | Blob SHA-1 Git | Estado |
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

Matriz literal intacta; SHA de blob acredita igualdad de recursos en Git, no autenticidad de archivos parroquiales. Diagnóstico P84 permanece separado e inalterado desde P8.4.

## 2. Matriz individual 161–180

Requisitos literales de [matriz-250.md](matriz-250.md). V = verificado dentro del alcance auditado; P = parcial (cobertura o remediación insuficiente); B = bloqueo por brecha demostrada o riesgo de pérdida en flujo afectado. V en una auditoría (161, 162, 177) o comprobación (179) no certifica seguridad integral. V en propiedades de respaldo está restringida a la carga lógica de los formatos ordinarios y no al archivo activo V2, al perfil, los secretos o la custodia física. La matriz literal conserva estados iniciales; este dictamen añade los estados de auditoría sin sobrescribirla.

| Nº | Requisito literal | Estado | Evidencia, límite y acción |
|---|---|---|---|
| 161 | Auditar el formato de respaldo JSON. | V | P8.1.1–3: inventario de envoltura, carga, categorías y anomalías; lectura exacta y límites documentados. Auditar no equivale a validar todo contenido. |
| 162 | Auditar el formato de respaldo .pdoc. | V | P8.1.1–3 y P7.5.3: cabecera y 29 bloques cifrados, detección por contenido, rechazo de alteraciones y divergencia de despachador ante espacios. Auditoría cumplida; robustez pendiente. |
| 163 | Cifrar todo el contenido confidencial de ambos formatos. | V | P8.1.1: marcadores de los 24 modelos, originales, bajas, historias, datos institucionales y logo protegidos en cargas ordinarias; P7.5.3 alteración rechazada. Alcance de contenido lógico exportado, no metadatos públicos (tamaño/cantidad), campos agregados externamente, residuos de perfil o fugas universales. |
| 164 | Incorporar registros, fotografías, documentos e historiales protegidos. | V | P8.1.1: 24 modelos, 3 originales, 2 bajas, 3 asociaciones, 2 revisiones, 4 expediciones, reimpresión/anulación, cuatro lecturas exactas; P8.5 confirma restauración de fixtures. Miniaturas derivadas y residuos fuera del respaldo lógico; validez semántica separada (174/175). |
| 165 | Incorporar la configuración institucional y el logotipo protegidos. | V | P8.1.1: seis campos, logotipo y membrete del origen y copia institucional histórica en carga cifrada; cuatro lecturas exactas. No acredita cifrado de la configuración local V2 ni validación del logo (175). |
| 166 | Permitir respaldos protegidos mediante la contraseña maestra. | V | P8.2.1: JSON y PDOC ordinarios protegidos con maestra original explícitamente introducida como contraseña de copia; tras rotarla, sólo la original lee esas copias. No se reutiliza automáticamente clave de sesión. |
| 167 | Permitir respaldos protegidos mediante una contraseña independiente. | V | E02 y P8.2.1: credenciales independientes, lectura exacta y rechazo con otra credencial; cambio de maestra no cambia contraseña histórica. La política de longitud de generadores ordinarios es menos estricta; no aprobarla como política única. |
| 168 | Implementar la verificación criptográfica del respaldo sin restaurarlo. | V | P8.2.1 y P8.3.1: UI de verificación criptográfica sin aplicar, claves erróneas y manipulación denegadas, selección/contraseña nueva invalidan verificación, inventario exacto. No prueba frescura, semántica o autorización. |
| 169 | Incorporar recordatorios locales y registrar la fecha del último respaldo generado, sin afirmar que se guardó físicamente si no puede comprobarse. | P | P8.2.2: recordatorios por ausencia/antigüedad, seis intentos inválidos sin alterar fecha; dos generaciones con fecha registrada pese a descarga interceptada. Texto pide verificar descarga correctamente, pero fecha futura/inválida suprime recordatorio. Corregir fecha y distinguir generación/confirmación externa. |
| 170 | Documentar la custodia externa de respaldos y la vigencia de sus credenciales originales. | V | P8.2.1/2 y procedimiento de fase-8.md: vigencia de credenciales originales, separación de generaciones, destinos externos, verificación y custodia por titular. Es documentación; ninguna copia física real acreditada. |
| 171 | Exigir autenticación adicional antes de sustituir el archivo activo. | V | P8.3.2 exige maestra vigente; contraseña de entrada denegada, confirmación/cancelación comprobadas; P8.5 opera sólo con autorización y snapshot vigente. Alcance de ruta ordinaria, no prueba de identidad del responsable ni autoriza uso real. |
| 172 | Autenticar criptográficamente el respaldo antes de activarlo. | V | P7.5.3, P8.3.1 y P8.5: alteración de ciphertext en ambos formatos rechazada en UI, restaurar sin objeto verificado denegado, instantánea obsoleta rechazada. Autenticidad criptográfica no equivale a última versión, procedencia ni integridad semántica. |
| 173 | Validar su estructura, versión y referencias internas. | P | P8.3.1: nueve anomalías estructurales por formato rechazadas; P8.1.3: JSON acepta fecha ausente/malformada y campo raíz extra, ambos aceptan campos adicionales/estructura institucional parcial y tipos no validados. Armonizar contrato y diagnóstico no destructivo; no aplicar anomalías. |
| 174 | Comprobar la integridad de registros, documentos e historiales. | P | P8.1.1 y P8.3.1 autentican y verifican referencias; P7.2/4/5 y P8.3.1 detectan contenido actual requerido vacío, tipo histórico inválido, incoherencia cronológica y versiones antiguas auténticas. Diagnóstico P7.2 no integrado; exigir revisión/procedencia sin perder el original. |
| 175 | Comprobar la integridad de fotografías y configuración institucional. | P | P8.3.1 rechaza asociaciones inválidas y tipo institucional conocido, pero acepta foto/logo no decodificables y tipo de membrete incorrecto; P6.3 aislado detecta firmas. P8.4 evidencia configuración inválida recuperada antes de autenticar. Integre control sólo en candidato separado; no eliminar fotografías ni sustituir configuración a ciegas. |
| 176 | Generar un respaldo preventivo protegido antes de la restauración. | V | P8.3.2, P8.5.1/2: preventiva JSON cifrada, exacta del vigente o ganador concurrente, credencial propia, cancelaciones/confirmaciones anteriores a staging. Descargas temporales acreditadas en CI, no custodia física real. |
| 177 | Auditar la seguridad del mecanismo persistente de recuperación transaccional. | V | E01/E03/C04 y P8.4.1–3: auditoría reproduce aborto entre almacenes, marcador retenido/consumido, referencia y tipos atípicos, diagnóstico apartado. V por auditoría completada, no por recuperación segura; bloqueos 178 y 118–120 subsisten. |
| 178 | Rechazar marcadores inconsistentes o manipulados. | B | P8.4.2: cuatro marcadores presentes son ignorados; cadena institucional no JSON con referencia coincidente se aplica antes de autenticación y consume marcador. P8.4.1: configuración divergente sobrescrita, mensaje erróneo. El diagnóstico aislado no remedia V2. Bloqueo nuevo: detener recuperación automática dudosa; candidato autenticado y pruebas adversas antes de promoción. |
| 179 | Comprobar recuperación repetida, concurrencia e interrupciones. | V | P8.4/5: fallos inyectados, reintentos, dos pestañas, exclusión crítica, ganador concurrente, invalidación y relectura; 2 casos P8.5 PASS. Es comprobación reproducible, no simulación exhaustiva de fallos ni corte físico. |
| 180 | Garantizar que una restauración fallida no exponga datos ni destruya el archivo válido. | P | P8.5.1/2 preservan canónico y copia vigente, etapas cifradas, error genérico y reintento exacto antes de commit. Residuos retenidos; P8.4 evidencia no atomicidad entre almacenes y mensajes incorrectos, 139 sigue B. No hay prueba de destrucción total del archivo, tampoco garantía integral de confidencialidad o preservación en toda fase del commit; no promover hasta remediar 178/139 y probar límites físicos. |

**Balance P8.6: 14 V (161–168,170–172,176–177,179), 5 P (169,173–175,180), 1 B (178). Total 20.** Acumulado fases 3–8 (051–180): **69 V / 48 P / 13 B**, total 130, sobre previo 55 V/43 P/12 B del tramo 051–160. No se extrapola a los 250 ni se cuenta F19 como requisito adicional. Bloqueos vigentes: 066,091,096,107,118,119,120,124,125,127,130,139,178; 069 P y F19 bloqueada. No reclasificaciones anteriores.

## 3. Prioridades de remediación para un candidato futuro

- **R8-A / 178 (bloqueo nuevo, prioritario):** no recuperar automáticamente una configuración o consumir marcador legado dudoso. Autenticar estado lógico, configuración y referencias bajo una decisión de commit en candidato separado, distinguir ausencia/presencia real, sesión/revisión, detener ante inconsistencias, preservar estado y comunicar efecto real. Integrar pruebas antes/después del commit, fallo tras escritura, reintento divergente y marcadores atípicos. No modificar V2 congelado ni usar diagnóstico P84 como herramienta de reparación.
- **R8-B / 173–175 (parciales):** contrato de lectura explícito y consistente de JSON/PDOC, límites y datos extra; diagnóstico separado de autenticación, analizar tipos/fechas/campos requeridos, historia, referencias, fotos/logotipos decodificables, preservar original y distinguir revisión de aprobación. No aplicar archivos anómalos, cambiar fechas o borrar contenido por diagnóstico. Coordinar P6.3/P7.2 P7.4–5 y E06; determinar procedencia/frescura mediante referencia confiable, no prometer anticopia.
- **R8-C / 169,166–167,176:** política coherente de longitud Unicode para nuevas credenciales sin invalidar copias históricas; corregir lógica de fecha inválida/futura; distinguir generación/verificación, confirmación de custodia y copia recuperable externa. La descarga de prueba no demuestra presencia o legibilidad de un archivo real en el destino del titular.
- **R8-D / 180,139,107,118–120,F19:** mantener revocación transversal y guardas de persistencia; verificar etapas preparadas y residuos cifrados sin limpiarlos, estados canónicos y configuración antes/después del commit, continuidad de preventivo, fallos/límites de almacenamiento y revocación, protocolos de recuperación en equipo autorizado sólo tras gates. P8.5 preservó el fixture ante fallos anteriores al commit, pero no acredita atomicidad entre stores, ausencia universal de pérdida o exposición, ni apagado físico. El resultado de P8.4 impide afirmar garantía integral.

Priorizar R8-A y puertas críticas anteriores antes de cualquier integración o prueba con datos reales. No publicar ni fusionar, no migrar archivo habitual, no limpiar residuos, no activar correlativos, no emitir documentos reales ni modificar candidatos. Se conserva el conjunto autorizado: auditoría y pruebas ficticias descartables. 

## 4. Recomendación de continuidad: fase 9 (181–200)

Abrir exclusivamente auditoría de **seguridad frente a inyección de contenido y política de seguridad del contenido (CSP)**, una vez aceptado expresamente este cierre. No repetir ensayos de las fases 6–8 que ya acreditan literalidad, aislamiento y bloqueo completo; reutilizar resultados sin cerrar 139,178 ni F19. Verificar primero un inventario de sinks/rutas actuales y no tocar recursos funcionales. Propuesta de intervenciones:

| Intervención | Requisitos | Alcance de auditoría |
|---|---|---|
| P9.1 | 181–184 | Inventario estático y clasificación de usos de innerHTML, insertAdjacentHTML, eval/Function/equivalentes, construcción dinámica de elementos/atributos. Distinguir aplicación V2, laboratorios y pruebas; referencias de líneas y contexto; sin cambios funcionales. |
| P9.2 | 185–188 | Reusar literalidad de P6/7; ensayos focalizados con marcadores inocuos y caracteres/atributos/URLs no autorizados en perfiles descartables; demostrar si se interpretan como texto, no ejecutar cargas reales. |
| P9.3 | 189–190 | Respaldos autenticados con contenido sintético inerte, ruta de lectura y vistas, búsquedas y documentos; separar escapes/validación y evidencia de ejecución/no ejecución. No restaurar datos reales ni insertar contenido ejecutable en aplicación habitual. |
| P9.4 | 191–197 | Diseño de CSP en laboratorio separado: scripts, conexiones, contenido incrustado, inline, form-action, inclusión en marcos. Revisar restricciones por entorno y mecanismo de entrega, sin alterar V2 ni publicar. |
| P9.5 | 198–200 | Compatibilidad de CSP experimental con fotos, logos, recursos locales/offline, vistas documentales e impresión; documentar límites reales de GitHub Pages y diferenciar ejecución CI de navegador físico. |
| P9.6 | 181–200 | Matriz literal, comparación de congelamientos, dictamen y puertas de continuidad. |

**Se solicita la aceptación expresa del cierre condicionado de la fase 8 antes de abrir fase 9.** No requiere nueva campaña manual. El CI del commit exclusivamente documental se ejecutará automáticamente; no afirmar su resultado hasta contrastar logs. La fase 9 es auditoría, no autorización de producción.


## 5. Aceptación expresa y apertura de fase 9

23/12/2026, El Salvador. Titular: «Acepto el cierre condicionado de la fase 8. Continuemos con la fase 9.»

Cierre documental P8.6, commit 5fd5216f1d424dab8e9e189bb7c7de0f311747a6: [CI 51472290161](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51472290161), job 159064218686, success; logs 68 lógica + 144 formularios + 252 Playwright = **464/464**. Aceptación no elimina bloqueos ni transforma caracterización en remediación. Sólo se autoriza continuar auditoría conforme a §4, con datos ficticios y sin modificar V2, D07, E05, E06, P6.3, P7.2 o P8.4. No migrar, limpiar residuos reales, integrar prototipos, activar correlativos, emitir documentos reales, fusionar o publicar.
