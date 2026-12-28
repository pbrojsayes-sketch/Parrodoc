# Fase 12 — Validación final, trazabilidad y dictamen RC1 M2

Fecha local: 26/12/2026, El Salvador. Rama rc1-m2-seguridad. Apertura autorizada expresamente por el titular registrada en [cierre-fase-11.md](cierre-fase-11.md) §6. Corte base a8e3451b0d011c3e087e66b4484be1a14c8e3336. Candidato funcional V2 congelado c22bebe5f57dd716e31cfc1e964ee11e71a47faf. CI de cierre [#453](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52046944348), job 160928687132, success, logs directos: **481/481** (68 lógica, 144 formularios, 269 Playwright). P105_OFFLINE_ISOLATION conserva 0 inesperadas/bloqueadas/WebSocket en recorrido calibrado; P112_CSV_BYTES ambas rutas con aviso, reauth y bytes exactos; P112_DA_PRINT_LIMITATION vuelve a detectar el ancestro oculto, P112_PRINT_BOUNDARY conserva no visibilidad del índice/pdfText:unavailable, limpieza, revocación y payload exacto. No se ha reparado R11-A ni implementado R11-B. No contar regresiones repetidas ni pruebas de caracterización como correcciones.

## Plan de intervención

| Intervención | Requisitos | Alcance |
|---|---|---|
| P12.1 | 241–242 | Preservar matriz literal, consolidar 250 enunciados, método individual, estado y evidencia/faltantes. Recuperar estados históricos 001–050, conservar 051–240. |
| P12.2 | 243–246 | Reconciliar inventario inicial 254 y actuales 481, justificar adaptaciones, incluir pruebas específicas, Chromium CI y negativas, concurrencia e interrupciones. Reutilizar logs, no duplicar ensayos. |
| P12.3 | 247–248 | Consolidar vulnerabilidades, severidad, riesgos/reservas y condiciones de remediación; no certificar resolución sin evidencia, ni corregir de oficio candidato. |
| P12.4 | 249 | Consolidar F01–F19 y laboratorios separados, ratificaciones Windows/Chrome, F17 parcialmente trazable, F19 bloqueada, Android fuera de alcance; no repetir campaña salvo brecha real imprescindible y autorización. |
| P12.5 | 250 | Informe definitivo, verificación de condiciones y dictamen: aprobar sólo si se satisfacen requisitos de promoción, de otro modo mantener M2 no aprobado y proponer plan. Solicitar aceptación/decisión expresa, no anticiparla. |

## P12.1 — Consolidación de la matriz

### Preservación literal (241)

Se recuperó [matriz-250.md](matriz-250.md) en commit de aprobación f440775d0b1f1b10239ae5511a4e5e028577b2ad, candidato congelado c22bebe5f57dd716e31cfc1e964ee11e71a47faf y corte a8e3451. Los tres tienen idéntico blob Git **5f6769f06c6f4b946a8fe896a18888fd66a822d0**, texto UTF-8 idéntico y 250 filas consecutivas 001–250 con requisito literal intacto. No es comprobación de un paquete local instalado. Se conserva ese documento sin editar. 241 V documental. La comparación c22bebe→a8e3451 registra 189 commits por delante, 61 cambios de rutas: documentación/ensayos de auditoría y dos workflows auxiliares históricos (.github/workflows/rc1-m2-f17.yml y rc1-m2-local-launcher.yml); no cambios a los cuatro recursos activos desde congelación. No tocar los workflows ni laboratorios en esta intervención.

### Trazabilidad individual (242)

Se crea [matriz-consolidada-001-250.md](matriz-consolidada-001-250.md), separada de la fuente literal. 250 filas, 250 identificadores únicos consecutivos, correspondencia exacta de texto literal 250/250, método individual no vacío 250/250, evidencia/hito de evidencia no vacío 250/250 y cinco celdas por fila, verificado mediante script sobre texto en memoria antes de commit. No significa 250 pruebas ejecutadas. Los métodos describen comprobación aplicable/esperada, incluidos controles aún pendientes. Se recuperan íntegros los estados de fase-1 y cierre-fase-2, no se asigna V por inferencia a sus parciales aunque exista material posterior. Fase 2: conservar 050 P pese a corrección 616af6d y CI100–102 269/269 por alcance de integración, cuota y migración; 034 P mediciones físicas faltantes. 011–012 P conservados, candidatos a revisión únicamente con evidencia específica y dictamen, no por asociación. Se cotejaron textos 021–240 con el literal; los textos de 001–020 se obtuvieron de matriz literal y sus estados/métodos/evidencia de fase-1. Se conservan límites y fuentes por fase. No se modifica matriz anterior ni se reevalúan estados por una corrida verde. Ninguna fila N/A por decisión de excluir Android de validación manual.

| Rango histórico | V | P | B | Total |
|---|---:|---:|---:|---:|
| 001–020 | 18 | 2 | 0 | 20 |
| 021–050 | 22 | 8 | 0 | 30 |
| 051–080 | 20 | 9 | 1 | 30 |
| 081–100 | 10 | 8 | 2 | 20 |
| 101–120 | 13 | 3 | 4 | 20 |
| 121–140 | 6 | 9 | 5 | 20 |
| 141–160 | 6 | 14 | 0 | 20 |
| 161–180 | 14 | 5 | 1 | 20 |
| 181–200 | 12 | 8 | 0 | 20 |
| 201–220 | 9 | 11 | 0 | 20 |
| 221–240 | 11 | 8 | 1 | 20 |
| **001–240** | **141** | **85** | **14** | **240** |

051–240 coincide con cierre P11.5 (101/75/14). Las primeras 50 incorporan 40 V y 10 P, no son ensayos nuevos ni levantan bloqueos. **Balance provisional de las 250 filas:** 142 V (incluido 241), 86 P (incluido 242), 14 B y 8 sin dictamen (243–250). 242 P provisional: completada la estructura de trazabilidad de las 250 filas; referencias y evidencia final de 243–250, así como verificación individual de condiciones de fase 12, todavía pendientes. La verificación de campos y número de filas no certifica el contenido de cada resultado ni constituye una nueva prueba funcional. Las versiones históricas de los documentos fuente contienen evidencia temporal que se complementa según sus propios cierres, no se confunde con una ejecución vigente.

14 bloqueos conservados: 066,091,096,107,118,119,120,124,125,127,130,139,178,236. R11-A condición adicional de promoción, R11-B 236 B, 069 P, 199 P, F19 bloqueada. Reservas anteriores de custodia, entrega, vulnerabilidades y demás controles permanecen. Módulo no aprobado para explotación/activación; la matriz no constituye certificación externa. No solicitar secretos ni abrir archivos reales. No nuevas pruebas funcionales en P12.1, no intervenir PC del titular. El commit documental dispara CI ordinario, no anticipar resultado. Próxima intervención P12.2 (243–246), reconciliar pruebas M1 y evidencia automatizada actual sin repetir campaña manual.

## P12.2 — Reconciliación y validación automatizada (27/12/2026, El Salvador)

Corte 19e53c57814310352a0ecb6aea57ad55c40a870f. [CI #454](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52051818734), job 160944418951, intento 1, success, logs directos: **481/481** (68 lógica + 144 formularios + 269 Playwright; 4,9 min Playwright). [CI #70](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/46910031234), job 143562636260, intento 1, success, commit d752f886e75bf0297d775b6135d4fd615395ea33: 254/254 (68 + 144 + 42; 27,1 s Playwright). Comparación desde M1 c36199b73776e577820d190bf38ac8ce4763d8e2 a CI70: sólo workflow y matriz literal, fuentes de pruebas idénticas. No se ejecutan casos nuevos ni se modifican suite/candidato/archivos de CI por esta intervención. Se reusan logs directos y fuentes exactas, no sólo los totales.

### 2.1 Reconciliación 243

Se obtiene [inventario-regresion-p122.md](inventario-regresion-p122.md): 68 rótulos lógica, 144 casos de formularios derivados de las aserciones y recorrido exacto, 42 pares de casos originales y 227 adicionales, con localizadores Git y resultados. Comparación en memoria: dos scripts Node idénticos byte a byte; 68/68 líneas OK homónimas y en el mismo orden en CI70 y CI454; formularios mismos 24 modelos × 4 casos iniciales + 24 × 2 adicionales, 96 y luego 144 aprobados en ambos logs (no se suman 96 a 144, no log individual para formularios). Los seis archivos Chromium M1 conservan 42/42 claves únicas ruta+rótulo; 269 claves actuales únicas; conjunto de originales incluido íntegramente, sin faltantes; 227 adicionales, todos en tres archivos M2. Posiciones/line numbers se trazan en inventario, no comparan números ordinales como si fueran identidad estable. No se redefine el total original. Conteo confirmado por logs: ningún caso faltante entre los listados como aprobados, 42 y 269 respectivamente. No afirmar equivalencia de código de producción M1 vs V2, sólo conservación de controles y títulos con adaptaciones de instrumentación descritas.

| Fuente | M1 | M2 actual | Observación |
|---|---:|---:|---|
| pruebas-rc1-m1.cjs | 68 | 68 | Idéntico, blob e73466abcd0783cf6e19b05c8eadcff1764ab856 |
| formularios.cjs | 144 | 144 | Idéntico, blob 2193f62a5ee9a314caf3e4af53acb85efdf40b72 |
| ciclo-ui.spec.cjs | 1 | 1 | Adaptado, mismo título |
| cierre.spec.cjs | 3 | 3 | Idéntico c08b03127a2b7f0fc4896cde6a625440f206ffdf |
| documentos.spec.cjs | 24 | 24 | Idéntico 1b2264fc43e454ed59c8afa633a8537ce27311a3 |
| integridad.spec.cjs | 1 | 1 | Idéntico 36622aee9fc0de94869ecdae69e0a843413344b0 |
| recuperacion-ui.spec.cjs | 11 | 11 | Adaptado, mismos títulos |
| restauracion.spec.cjs | 2 | 2 | Idéntico dbb1e8bad48773a953a3582c8d9fa55894201984 |
| m2/prototipo-v3.spec.cjs | 0 | 4 | Experimental, ee30257242f6b9a3e9ad6ca0e6c1936c5ab5086d |
| m2/seguridad.spec.cjs | 0 | 165 | Mixto V2/laboratorios/caracterización, 88c90f1ad7f9eebe2e4fd774070a20b0c5b84471 |
| m2/transaccion-v3.spec.cjs | 0 | 58 | Experimental V3/D07/E05/E06, bcfb3ba18d22dcb3b30bd073d69abec6b416dc15 |
| **Total** | **254** | **481** | 227 adicionales, 254 originales conservadas |

Justificación de adaptaciones, cotejo de líneas completas de los dos archivos distintos entre c36199b y 19e53c5:

- ciclo-ui.spec.cjs c76213a2596f981af994db87c91018261cc7581e → 52f1c776b026c31f9789489cc40c4ca867798ef4: única línea añadida L17 espera confirmación «Configuración guardada», busy=false y valor de parroquia del fixture antes de cambiar de vista. Sin retirar asertos ni cambiar título. Justificado por guardas de operación asíncrona de M2; conserva ciclo/archivo/restauración.
- recuperacion-ui.spec.cjs ea82e68b86d853d5bb34440ee5b3dd254f9dad1f → 381ff0d857ec2f93dff7085b3897db5fe9066511: L4 helper de alta espera estado institucional guardado, busy=false y parroquia exacta, navegación activa y botón visible; L22 y L78/L115 diálogos aceptan contraseña sintética válida si prompt, confirmaciones como antes; L80/L101 esperan institución B exacta; L98–111 instala/retira manejador de diálogo en pestaña correcta y finally libera exclusión crítica del fixture. Se conserva control negativo de operación crítica (`Otra operación crítica`) y comprobación de institución B sin sobrescritura, cancelación preventiva en restauración, fallo de cuota, marcador, recuperación, legado, conservación y reapertura. No se desactiva autenticación; los prompts se satisfacen con credencial ficticia del propio ensayo. No se retiraron aserciones en diferencias observadas. 11/11 títulos intactos. Son adaptaciones históricas del instrumental, no cambios en este commit. Conservación de títulos y diff revisado no implica que todo uso real de la interfaz esté verificado.
- Workflow .github/workflows/rc1-audit.yml: de 7c38859063e4747b9b9c37e2235e279e2db05c0b a 040f8cd33fd663b967ca70faa47917132fb0a9f3. Nombre/trigger/condición de rama pasan M1→M2; comando Playwright añade tres specs M2, conserva seis originales, ambos Node y servidor loopback, 1 worker, read-only contents, persist-credentials:false, sin pasos de despliegue. No cambios en esta intervención. El CI70 ya apuntaba a rama M2. Requisito 243 V en alcance probado: regresión original completa cotejada, adaptaciones identificadas y justificadas.

### 2.2 Pruebas específicas (244) y GitHub Actions Chromium (245)

227 casos adicionales frente a M1: 165 de seguridad.spec (suite mixta V2, caracterización, auxiliares de laboratorio/diagnóstico y CSP experimental), 4 prototipo-v3 y 58 transaccion-v3 (62 experimentales, no integración). Inventario individual con rótulo y enlace a línea. Ejemplos directos 35/37 Web Crypto, parámetros y alteración; 44 autorización efímera, 55/57 limpieza de referencias/buffers, 63/64 cambio/aborto, 103–105 revocación de exportación, 122–124 recifrado, 129–130 cifrado por categoría y respaldos; 138–157 fotos, consulta y bloqueo; 170–181 respaldos/persistencia; 182–193 entradas adversariales y CSP aislada; 194–198 SW/CSV/impresión. V3 30–33/199–225, E05 226–241, E06 242–256 identificados separadamente; no demostrar que V2 ya dispone de recuperación V3, migración o todas las guardas propuestas. Requisito 244 V por implementación y ejecución de ensayos de seguridad/criptografía específicos, sin certificación de cobertura criptográfica exhaustiva.

245 V: workflow exacto y resultados CI70 y CI454, ambos ubuntu-24.04, Node v22.23.5, Playwright 1.56.1 solicitado, descarga Chromium 141.0.7390.37 build v1194, 1 worker. CI454 269/269 casos Chromium reportados en lista, todos con marca de aprobación; 42 M1 + 227 M2. No reproducibilidad universal de herramientas: npm sin lock, acciones por tags y versiones/avisos/entrega pendientes R10-A; no medir navegador Windows del titular ni instalar nada. No extrapolar a otros navegadores/Android, actualizaciones funcionales o todos los dispositivos. CI de auditoría sin publicación, no evidencia de promoción.

### 2.3 Negativas, manipulación, concurrencia e interrupciones (246)

Cotejo de casos aprobados en CI454 (ordinales del inventario, no número de requisito). Ejemplos y límites por categoría:

| Categoría | Casos representativos | Alcance y reserva |
|---|---|---|
| Negativas y revocación | 37, 41–44, 48–51, 53–58, 65–66, 78, 83, 85, 97–105, 109–116, 122–124, 197–198 | Claves erróneas/validez/alteraciones, cancelación, caducidad, exclusión y limpieza. No resuelve ausencia de F19/066 ni guardas internas R6/139. |
| Manipulación | 35,37, 127–134, 140–144, 154, 161, 166–169, 171–175, 178–179, 182–187, 200, 205, 207, 212, 227–228, 235, 245–246, 255–256 | Cifrado alterado, estructura y metadatos, legados, contenido adversarial, marcador e inventario. Aceptación de anomalías/rollback auténtico caracterizada no es reparación; separar laboratorios. |
| Concurrencia | M1 3/266 (actual), 43,46–47, 66,76,81–85,96–108,115–116,135,156,163,168,181; experimental 199,201–205,212,215,218–222,230,237,248 | Guardas, CAS, cambios concurrentes, bloqueo/revocación; no prueba todas las intercalaciones ni identidad entre orígenes/perfiles o atomicidad física. |
| Interrupciones | M1 262–265 actuales; 64,73,79–80,94–95,106–108,136,177–181,194–196,198; experimental 199,201,229,248 | Fallos controlados/simulación de cuota, staging, transporte, restauración, impresión y conservación. No afirmar apagado eléctrico real ni ausencia de efectos en todos los almacenes. |

Se confirma evidencia adversa positiva de caracterización en CI454 (no resultado esperado de seguridad satisfecho): P65_PENDING_LOCK_CHARACTERIZATION indica lecturas internas/repoblación oculta durante bloqueo pendiente (139 B), P72_PENDING_ADMIN_CHARACTERIZATION análogo; P75_HISTORY_ROLLBACK_CHARACTERIZATION acepta copia auténtica antigua sin anulación (límite de replay), P84_CROSS_STORE_RECOVERY aplica configuración pese a aborto y marcador pendiente (178 B), P84_ATYPICAL_MARKERS conserva inconsistencias, P104_UPDATE demuestra límites de caché/pestañas mixtas; P112_DA_PRINT_LIMITATION conserva índice no visible, P112_PRINT_BOUNDARY PDF sin texto extraído e índice no imprimible (R11-A). P105_OFFLINE_ISOLATION cero inesperadas/bloqueadas/WebSocket en recorrido calibrado, no garantía universal. P112_CSV_BYTES acredita neutralización/parsing y avisos de dos rutas, no ejecución en hoja de cálculo. 236 B historial técnico ausente por inspección, no se transforma en caso aprobado. No debilitar asertos, no remediar por modificar candidato congelado. 246 V por ejecución de pruebas de las cuatro categorías y evidencia negativa preservada, no por ausencia de vulnerabilidades.

| Nº | Estado provisional | Referencia |
|---|---|---|
| 243 | V | 254/254 originales cotejadas: 68 rótulos, 144 casos de fuente idéntica y 42 pares ruta+título; adaptaciones de dos specs y workflow documentadas. |
| 244 | V | 227 adicionales específicos (165 mixtos, 62 experimentales), inventario y CI454. |
| 245 | V | CI70 y CI454 con Chromium; 269/269 en último corte; ambiente indicado. |
| 246 | V | Pruebas negativas/manipulación/concurrencia/interrupción y caracterizaciones conservadas, §2.3. |

**Balance actualizado provisional 001–250:** 146 V, 86 P, 14 B, 4 pendientes (247–250). Los cuatro V acreditan actividades de prueba, no corrección integral del candidato; 242 sigue P hasta completar evidencia de fase 12; los 14 B históricos y R11-A adicionales permanecen. Se actualizan sólo cuatro filas y cabecera de matriz consolidada, no literal original ni otros dictámenes. Ningún cambio funcional, pruebas anteriores, dependencia, workflow o archivo habitual. Próxima P12.3 (247–248), evaluación de vulnerabilidades/riesgos y condiciones de remediación antes de aprobar, con evidencia y severidad documentada. No iniciar remediación ni aprobar módulo 2 sin resolver condiciones. CI documental posterior pendiente de verificación; no anticipar resultado y no pedir pruebas manuales adicionales.

## P12.3 — Vulnerabilidades, bloqueos y riesgos residuales (27/12/2026, El Salvador)

Corte 77cb5334b1f6d2b4b327fee296b94f1af5da88a5. [CI #455](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52215285571), job 161468369798, success, logs directos: 68 lógica + 144 formularios + 269 Playwright = **481/481** (5,0 min Playwright). Confirma nuevamente P65/P72 (consulta interna/repoblación oculta en bloqueo pendiente), P84 (configuración aplicada pese a aborto/marcadores atípicos) y P112 (índice oculto y PDF sin texto extraído). No atribuir corrección ni ausencia de exposición universal. Cotejo directo: index.html 9dcab42825ad59fa7fa519b482cb986fb1cffd48, sw.js 877d02af265a08be00c037a1c9096d33be94bc1b, manifest.webmanifest 1ccd9a9e9ea138071c3aeda76606fd41a6438ff1, icon.svg dc2784a2c0d850f92d5bdd69b926d15ecceb70cc y matriz literal 5f6769f06c6f4b946a8fe896a18888fd66a822d0 coinciden con candidato congelado y base. No ejecutar nuevos casos ni modificar archivos funcionales, laboratorios o workflows.

Se crea [registro-riesgos-p123.md](registro-riesgos-p123.md), con los 14 B técnicos/funcionales preexistentes individualmente, 86 P agrupados por familias primarias sin duplicación (comprobación en memoria de cobertura exacta: 86 únicos, sin faltantes ni extras), R11-A como condición de promoción adicional, limitaciones, exclusiones y criterio de salida para cada grupo. Clasificación local cualitativa de impacto/prioridad, no CVSS ni identificación de 14 CVE: distingue deficiencias reproducidas, ausencias funcionales, riesgos condicionados y evidencia insuficiente. No se ha confirmado incidente real ni explotación crítica del archivo habitual; no prueba ausencia de vulnerabilidades críticas.

### 3.1 Requisitos 247 y 248

| Nº | Estado | Dictamen |
|---|---|---|
| 247. Resolver las vulnerabilidades críticas y altas conocidas antes de aprobar el módulo. | B | Catorce requisitos bloqueados de fases anteriores, R11-A, reservas de integridad/confidencialidad y cadena de suministro siguen pendientes. #455 reproduce caracterizaciones de defectos; no hay remediación acreditada. B es puerta meta de aprobación no satisfecha, no nueva vulnerabilidad técnica independiente. |
| 248. Documentar los riesgos residuales, limitaciones y comprobaciones no aplicables. | V documental | Registro: 14 bloqueos individualizados, 86 parciales cubiertos sin duplicación, exclusiones de alcance, avisos de dependencias, reservas y orden de remediación. No implica resolverlos, certificar uso real, ni hacer N/A los requisitos no ensayados. |

Bloqueos 066,091,096,107,118,119,120,124,125,127,130,139,178,236 se conservan más 247 B. Prioridad de preservación y cadena de suministro, sesión/atomicidad (139/178/120/107/118/119), foto/compatibilidad (124/125/127/130), integración recuperación 066/091/096 tras puertas previas, historial 236 y salida/entrega R11-A y reservas. Los 14 técnicos no son 14 vulnerabilidades independientes. No aprobar mientras permanezcan sin resolver; 247 no se levanta por recuento de éxitos. 242 continúa parcial hasta concluir fase 12; 249–250 pendientes.

Contraste de avisos (27/12/2026): CI455 usa Node v22.23.5; el [aviso de seguridad Node 09/12/2026](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases) documenta correcciones altas de rama 22 en 22.24.0. Es nueva evidencia de versión de herramienta anterior al parche publicado, no vulnerabilidad demostrada de rutas del CI ni de Windows del titular. El [aviso crítico de JSON.parse](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability) excluye 22 para ese caso concreto. Chromium 141.0.7390.37 sigue anterior a [correcciones de Chrome octubre 2025](https://chromereleases.googleblog.com/2025/10/stable-channel-update-for-desktop.html); aplicabilidad exacta de CVE al build no certificada. Playwright npm 1.56.1 queda fuera de rangos publicados GHSA-7mvr-c777-76hp y GHSA-qxm8-4v54-964r; no atribuir automáticamente a PyPI/driver desconocido. R10-A/B y 202–204/206/207/209 P intactos. Se requiere inventario resuelto, actualización controlada/parcheada, locks/huellas y regresión autorizada, no instalar ni cambiar herramientas ahora. El registro incluye fuentes, condiciones y limitación de revisión selectiva (no SBOM exhaustivo).

**Balance provisional 001–250: 147 V / 86 P / 15 B / 2 pendientes.** De los 15 B, 14 corresponden a requisitos técnicos/funcionales previos, 1 a condición meta 247. 248 V sólo documental. No reclasificar 001–246. Se actualiza matriz consolidada (no literal) y se conserva el candidato. Siguiente P12.4 (249), cotejo de evidencia manual F01–F19, D07/E05 diferenciados, F17 parcialmente trazable y Android fuera de alcance; no repetir campaña ni pedir secretos. P12.5 emitirá recomendación final de no promover si subsisten bloqueos, sin confundir aceptación del fin de auditoría con aprobación de M2. No correlativos, migración principal, fusión, publicación, uso real o integración de laboratorios. CI documental posterior pendiente de verificación.


## P12.4 — Consolidación de validación manual (28/12/2026, El Salvador)

Corte f2718154f62380a5efaeffc650375eb7dc4417b1. [CI #456](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52217911632), job 161476765663, success; logs directos **481/481** (68+144+269; Playwright 5,7 min). Se conserva caracterización P65/P72, P84 y P112, no se corrigen defectos; riesgos de versiones de herramientas P12.3 permanecen. Cuatro blobs activos V2 y matriz literal cotejados iguales. Nueva [consolidación individual de evidencia física](validacion-manual-p124.md): F01–F19 con referencia específica del protocolo, resultado final histórico, procedencia, límites y condiciones de seguimiento. Windows 17 PASS + F17 PASS funcional/documentación parcial = 18 casos ejecutables satisfactorios en alcance acordado; F19 bloqueada por ausencia de integración; Android 19 no ejecutados/fuera de alcance, no N/A técnico ni acreditación para emergencia. C06-FOTO-01 (no reproducida), Edge (continuidad Chrome desde respaldo, origen no recuperado), F11 (sin carrera simultánea forzada) y F16 (ratificación directa después de revisar procedencia, sin punto exacto de transacción) conservan limitaciones.

Se cotejaron nuevamente originales F17 disponibles (sólo revisión local segura): dos baseline únicos 10/50, dos verify 10, duplicado exacto del baseline 10 y cuatro backups cifrados (4/4 tamaño/hash coincidentes con baseline; no descifrado ni copia al repositorio). Verify 10 match=true, operator_declared_restoration=true y observed=snapshot; base/origen/target/browser coincidentes, tiempo JSON null y PDOC 2 s consignados por operador. Preservar discrepancia de guardas y cinco informes no localizados (nueva búsqueda por títulos sin coincidencia exacta), medidas sólo declaradas lote 100, 23 residuos en 50 y persistencia no concedida. No fabricar informes ni repetir campaña. D07 W01–W08 8/8 en laboratorio, E07/E05 alcance reducido sin convertir W07.2–3/W09 ni controles omitidos en ratificados; E06 capacidad sintética independiente. Fases 6–11 no constituyen nueva campaña física. No se incluyen secretos ni datos reales. 

**249 P** por evidencia incompleta F17/F19 y límites, pese al cierre funcional de campaña Windows acordada; no levantar ningún estado previo ni reconocer integración activa por experimentos. **Balance 147 V / 87 P / 15 B / 1 pendiente (250)**. 242 P hasta cierre final; 247 B puerta de aprobación, 14 B técnicos/funcionales anteriores conservados. P12.5: informe definitivo, condiciones de promoción y solicitud de decisión expresa diferenciando cerrar auditoría de aprobar M2. Ningún cambio funcional, correlativos, migración, fusión, publicación ni prueba manual nueva.


## P12.5 — Informe definitivo y cierre condicionado propuesto (28/12/2026, El Salvador)

Corte 907f18f9727422dc97c2dd10086a8d926b3b41ef. [CI #457](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52331079192), job 161850033130, success, logs directos 68+144+269 = **481/481**, Playwright 5,9 min. P65/P72, P84 y P112 reproducen límites conocidos; P105 calibrado confirma alcance offline, no remediación ni cobertura absoluta. Node/Chromium siguen en versiones previas constatadas. Cotejo con candidato c22bebe: ahead 193/behind 0, 66 rutas sólo auditoría y dos workflows auxiliares históricos, cuatro recursos V2 y revisados D07/E05/E06/P6.3/P7.2/P84 intactos; literal idéntico a aprobado. 

Se emite [informe definitivo y dictamen](cierre-fase-12.md). Cotejo 11 blobs originales de dictámenes: 240/240 estados coinciden con matriz, 220/220 literales 021–240 coinciden con fuente histórica, 250/250 literales con matriz original aprobada; métodos y evidencia disponible/faltante individualizados en 250/250, no 250 cumplidos. 242 V documental (asignación), 250 P (informe emitido y condiciones contrastadas, aprobación integral no procedente; aceptación del cierre condicionado pendiente). Únicas filas modificadas 242/250. **Balance definitivo 148 V / 87 P / 15 B / 0 sin dictamen**; 14 B técnicos/funcionales y 247 condición meta B; G13 242 documental cerrada, G01–G12 85 P intactos, 249/250 completan 87 P; R11-A condición adicional, no B adicionado. No nuevos ensayos manuales, F17 parcial y F19 bloqueada, Android fuera de alcance. 

Dictamen **favorable al cierre condicionado de la fase 12 y de la auditoría**, **desfavorable a aprobar/promover M2** mientras persistan condiciones incumplidas. Se solicita aceptación expresa; no se anticipa decisión. Propuesta R01–R06 de remediación controlada, primero preservar candidato separado y revisar herramientas/inventario antes de remediar. R01 requiere autorización expresa adicional del titular, puede incluirse en su misma respuesta al cierre. No se inicia código, rama nueva, correlativos, integración, migración principal, fusión, publicación ni uso real. Siguiente ejecución documental pendiente de verificación; no acreditar antes de observar.
