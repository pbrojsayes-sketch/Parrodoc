# RC1 M1 — Auditoría preliminar

Base: Beta 2 M6, blob index 115a652fbf04b693efffae0db14ce770572dd388. Rama independiente; main intacta.

## Resultados
- JavaScript inline y service worker: compilación sintáctica satisfactoria.
- 340 IDs HTML, sin duplicados ni referencias literales $('id') ausentes.
- 207 declaraciones de funciones en la base.
- Corrección de consultas tardías de reimpresiones mediante época y comprobación de sesión/vista.
- Búsqueda integral: nombres vigentes y anteriores en correcciones; observaciones y motivo libre de reimpresión.
- Versión y caché RC1 M1 en rama.

## Pendientes
- Auditoría completa HTML/CSS, eventos, formularios y arquitectura: no certificada.
- Riesgo de consistencia de respaldo fotográfico concurrente: blockEncode comprueba vaultRaw, pero photoWrite puede cambiar imágenes sin modificarlo. Revisar en integridad y respaldos antes de datos reales.
- blockRead usa Object.assign para metadatos: restringir esquema y validar límites.
- Revisar validación histórica, seguridad y memoria; pruebas reales de navegador, PWA, impresión, restauración, concurrencia y rendimiento pendientes.
- No se han ejecutado las 250 comprobaciones ni pruebas de regresión completas. No publicar hasta completar las verificaciones requeridas. No se añaden correlativos.

## Segunda fase
Commit 9bb09641d865e2cb85b710ba3fbf835e6cd5d5fe. Se añadió marcador de revisión fotográfica transaccional, comprobación de instantánea en respaldos y restauración, esquema explícito de metadatos .pdoc, rechazo de bloques vacíos, validación de expediciones antes de guardar y compatibilidad de puntero fotográfico v1. El marcador solo detecta cambios realizados por código actualizado; pestañas antiguas deben cerrarse antes de operar. Configuración localStorage e IndexedDB siguen sin transacción conjunta.

Pruebas aisladas ejecutadas: 24/24 (4 fechas, 2 punteros fotográficos, 8 reimpresiones, 10 anulaciones). Sintaxis y referencias DOM verificadas. No se ejecutó navegador ni IndexedDB real. Las 250 comprobaciones no están certificadas. Main no modificada. No publicar aún.

## Cuarta fase — 2026-12-01
Commit de código 0fa6200a82da3593063282c2b1a5d135a9a4843c. Se refuerza daFresh para exigir identidad de la clave de sesión original tras la espera de almacenamiento, y la consulta fotográfica de ficha integral para descartar resultados de otra sesión. No se modifica el formato de datos ni se añaden correlativos.

Evidencia adicional: 6/6 escenarios aislados de daFresh (sesión estable, bloqueo, nueva sesión, cambio de instantánea local, cambio persistido, bloqueo inicial). Inspección del blob posterior: 340 IDs HTML, cero duplicados, cero referencias literales $('id') ausentes; ambas protecciones presentes. Estas pruebas no equivalen a ejecución integral en navegador.

Al inicio de esta fase la rama estaba seis commits por delante de main. El informe recuperado no contenía sección de tercera fase; no se atribuyen resultados no documentados. Continúan pendientes la certificación de las 250 comprobaciones, auditoría completa de arquitectura/HTML/CSS/eventos/formularios, pruebas reales de IndexedDB, PWA, impresión, restauración, concurrencia y rendimiento. No se declara cierre de M1 ni autorización de publicación. Main no se modifica.

## Quinta fase
Commit 3a6269e9d343ce320f363e51dc140e30b65377e3. rcSnapshot y rcSnapshotCheck conservan identidad de sesión y verifican estado después de las esperas, incluyendo configuración. Sintaxis JS correcta. Pruebas aisladas sobre funciones extraídas del código: 7/7 (estable, cambio de sesión, bloqueo pendiente, cambio local, cambio persistido, cambio fotográfico, cambio de configuración). Acumulado documentado de pruebas aisladas: 37 (24+6+7), no necesariamente casos únicos. No se ha ejecutado IndexedDB real ni restauración integral; persiste ausencia de transacción conjunta con localStorage. Matriz individual de 250 puntos pendiente de recuperar propuesta original y verificar cada punto. Sin correlativos, sin modificar main ni publicar.

## Sexta fase (registro recuperado)
Suite inicial ca6ec9d: 37/37 en entorno JS con adaptadores. Catálogo de 24 modelos, sintaxis, DOM, manifiesto y fechas. No Node ni navegador real.

## Séptima fase
Suite ampliada 9457590: 68/68, incluye 37 anteriores y 31 adicionales (7 CSV, 4 normalización, 20 clasificación administrativa). Matriz provisional 3e2cf40 recuperada y verificada: 250 posiciones consecutivas, 25 áreas; texto literal individual no recuperado, por lo que no se certifican estados individuales. Inspección de validadores de cartas, constancias, permisos, delegaciones y charlas; falta ejecución funcional y renderizado de los 24 modelos. Sin cambios de producción ni publicación. Persisten pendientes navegador, IndexedDB, restauración y matriz literal. Sin correlativos.

## Octava fase
formularios.cjs (d3eeb51): 96/96 casos aislados ejecutados con adaptadores de lectura, aserción y campos ficticios; funciones reales extraídas del HTML, words y DOM simulados. 24 modelos × cuatro casos. navegador.md (85390de): procedimiento reproducible local, no ejecutado en navegador. No se detectaron fallos en casos ejecutados; no se modificó producción. Pendientes renderizado, IndexedDB, impresión, restauración, pruebas de requisitos específicos y cotejo literal de matriz. Sin correlativos ni publicación.

## Novena fase
Suite formularios.cjs ampliada (e3f06fd): 144/144 casos en entorno JS con adaptadores, 48 adicionales (24 requisitos particulares y 24 nombres especiales). documentos.spec.cjs (43ad53a): 24 pruebas de vista previa Playwright preparadas, sintaxis comprobada, no ejecutadas en navegador. Simulan sesión en memoria, sin persistencia. No se detectaron fallos en casos aislados; no se modificó producción. Pendientes ejecución Playwright, conservación visual de referencias sacramentales, textos extensos, impresión, almacenamiento y cotejo literal de matriz. Sin correlativos ni publicación.

## Décima fase
b7c18f8: ampliación de Playwright con referencias originales ficticias, texto largo sacramental, comprobación textual de ausencia de correlativo/QR y generación PDF. fc7201b: workflow de push exclusivo rc1-m1-auditoria, permisos contents: read, Node 22 y Chromium, sin despliegue. Consulta de ejecuciones por conector devuelve lista vacía; el endpoint filtra eventos PR y no acredita resultado de push. No se certifica ejecución Node/Chromium ni calidad de impresión. Sin cambios de producción, sin correlativos ni publicación. Pendiente consultar ejecución real y corregir fallos observados.

## Undécima fase
Consulta de estados y ejecuciones del commit dab5645: listas vacías; conector de runs filtra PR, no permite confirmar push. integridad.spec.cjs (180c398): 10 aserciones preparadas sobre historial sintético, AES-GCM, clave incorrecta, manipulación de photoSet, IndexedDB, conflicto y validación de respaldo. No prueba restauración completa ni acciones UI. Workflow ampliado para incluir suite; push solicita nueva ejecución, resultado no confirmado. No se modificó producción ni se certifican nuevos casos. Sin correlativos, fusión ni despliegue.

## Duodécima fase
Estados y runs de defe1c3 vacíos; sin evidencia de ejecución real. c270581: corregida aceptación de IDs fotográficos activos duplicados o en blanco en validateBackup. Sintaxis JS comprobada y cuatro casos aislados con validador anterior simulado, 4/4. d9a7bbc: dos casos Playwright de recuperación JSON/.pdoc con registro y fotografía ficticios, cuatro aserciones por caso; reproducen funciones internas de preparación y activación, no diálogo completo, configuración ni respaldo preventivo. 5af0ef2: CI ampliada. No ejecutados Node/Chromium. Sin correlativos, fusión ni publicación.

## Decimotercera fase
Estados y runs de ec84cf1 vacíos. Entorno local dispone de Node 22.16.0 y Chromium, pero git ls-remote falla por resolución DNS de github.com; no se obtuvo copia ejecutable. db3b813: seis aserciones adicionales preparadas en dos casos de recuperación; comprueban staging sin activación, contenido preventivo y configuración exportada, no restauración efectiva de configuración ni interrupción de proceso real. CI añade workflow_dispatch (disponibilidad manual depende de presencia en rama predeterminada), versión Node y ejecución de segunda suite incluso si falla primera. Sin ejecución confirmada ni corrección de producción. Sin correlativos, fusión ni publicación.

## Decimocuarta fase
Capturas de GitHub Actions aportadas por usuario: ejecución #16 (604fe9b) fallida en 11 s; formularios.cjs y npm install satisfactorios, Chromium omitido tras fallo de instalación: Playwright 1.56.1 no soporta ubuntu26.04-x64. Suite general no visible en captura. Commit 5c98b7d fija runs-on: ubuntu-24.04, conserva Node 22 y Playwright 1.56.1. Nueva ejecución por push pendiente de confirmación. Sin cambios de producción, correlativos, fusión ni despliegue.

### Cierre del bloqueo de CI (fase 14)
Evidencia visual aportada por usuario: runs #17 (1m10s), #18 (46s), #19 (3m41s) exitosos tras corrección Ubuntu 24.04. Usuario confirma todos los pasos de #19 verdes. CI operativa según evidencia aportada; logs detallados y conteos de pruebas no inspeccionados. No se incrementan contadores de aserciones sin logs ni se certifica la matriz completa. Sin cambios funcionales, correlativos, fusión o despliegue.

## Decimoquinta fase
458e268: tres casos nuevos Playwright: crear/bloquear/desbloquear por UI, rechazo de escritura obsoleta entre pestañas mediante funciones internas, cifrado/descifrado 1000 y 10000 registros con tiempos y tamaño. Sintaxis comprobada; no ejecutados aún. 649b819 incorpora suite a CI. Matriz contextualizada por área sin aprobar requisitos individuales: texto literal no recuperado. Logs #19 requieren URL real de ejecución o ID job; éxito global según capturas previas. Sin incidencia de producción verificada ni cambios funcionales. Cierre requiere cotejo literal, resultados detallados sin omisiones, UI expedición/reimpresión/anulación/restauración, interrupción real, offline y regresión. Sin correlativos, fusión ni despliegue.

## Decimosexta fase
Consulta de runs del commit 11940ee devuelve vacío: conector filtra eventos PR, no push. Sin logs reales de fase 15. 7152e08 añade ciclo-ui.spec.cjs, sintaxis comprobada; acciones UI con diálogos automatizados y window.print simulado, lectura de registros descifrados y fotos para aserciones. Comprueba referencias VII/023/0042 y transcripción, revisión, copia histórica, anulación y restauración JSON del mismo contenido. 3b62396 incluye caso en CI. No ejecutado aún; no demuestra restauración de contenido diferente, .pdoc por UI ni impresión física. No se verificó nueva incidencia de producción. Sin correlativos, fusión ni publicación.

## Decimoséptima fase
3f1d1a1 corrige prueba ciclo UI: motivo libre solo cuando corresponde y nuevo acceso tras recarga obligatoria de restauración. 84fe974 añade dos casos JSON/pdoc con archivo A frente a A+B, cancelación tras descarga preventiva y restauración efectiva esperada, y caso offline con service worker, recarga y escritura. Sintaxis de nueva suite comprobada; 39be70d incorpora a CI. No hay logs de fases 15/16: conector de consulta por commit solo devuelve eventos PR y falta ID de ejecución/job. No se ha verificado ejecución de nuevas pruebas ni corregido producción. Cancelación controlada no equivale a caída abrupta; comparación de fotografías/configuración diferente aún pendiente. Sin correlativos, fusión ni publicación.

## Decimoctava fase
Consulta de runs y combined status del commit 28ae52dbf3672fee50799aa740f08dd46683dcc0: ambas listas vacías; no equivalen a éxito ni fallo. Acceso directo a API desde entorno local bloqueado por resolución DNS. Se necesita URL de ejecución o job para recuperar logs con conector. Revisión de código de restauración: photoStageRestore precede a rcSnapshotCheck y storagePut; configuración institucional se escribe en localStorage antes de confirmar transacción IndexedDB. El catch revierte errores capturados, no una terminación abrupta. Riesgo estático abierto de configuración nueva con archivo anterior; no reproducido. No se modifica producción ni se añaden pruebas sin resultados de fases 15–17. Pendientes restauración diferenciada con fotos/configuración, interrupción abrupta, atomicidad y offline. Sin correlativos, fusión ni publicación.

## Seguimiento fase 18 — evidencia de ejecución #33
Capturas del usuario: Chromium instalado, formularios Node aprobados; Playwright 30 aprobadas y 4 fallidas de 34 (ciclo UI, JSON, pdoc, offline). Logs pdoc y offline muestran timeout locator.fill #parish por elemento invisible. Código confirma institutionPanel visible solo en settings. Commits 3328725 y 564e4a0 ajustan navegación de ambas suites, guardan configuración antes de entrar en editor; sintaxis comprobada. Pendiente regresión y diagnóstico de otros fallos; no se certifica restauración/offline ni se modifica producción. Sin correlativos, fusión ni publicación.

## Fase 19
Evidencia aportada por usuario: ejecución #40, 34 passed (12.0s), cero fallos; #38–40 verdes. e6bf525 añade tres casos a recuperación UI: JSON y pdoc con dos registros, fotos y configuración diferenciada, y diagnóstico mediante pausa artificial de storagePut seguida de recarga antes de confirmar IndexedDB. El último exige conservar configuración anterior y puede fallar por riesgo estático ya registrado. No equivale a corte eléctrico. Sintaxis comprobada, CI por push configurado, resultados nuevos pendientes. No se modifica producción hasta reproducir riesgo. Matriz conserva falta de cotejo literal individual. Sin correlativos, fusión ni publicación.

## Fase 20
Ejecución real #43 (46880433368): 36/37 Playwright, 23.2 s; Node verde. JSON/pdoc con fotos y configuración aprobados; interrupción antes de commit conserva filas y fotos pero adopta institución A en vez de B. Corrección 87061e6: marcador @restore-config en misma transacción IDB que archivo cifrado, aplicación idempotente al leer y eliminación tras escritura local. 76276fd: recarga de campos al inicio y guardado institucional bajo Web Locks, rechazo de archivo obsoleto. 86428d9: dos pruebas posteriores al commit con fotos y configuración. Sintaxis comprobada; CI disparado por push; pendiente resultado y cobertura de cortes físicos, pestañas con código antiguo y cotejo literal individual. Marcador contiene configuración institucional no cifrada (ya guardada en localStorage) y copia temporal del archivo cifrado; no cambia formatos de respaldo. Sin correlativos, fusión ni despliegue.

## Fase 21
Evidencia directa #48 (46903604826): 39/39 Playwright en 27.6 s, CI éxito; interrupciones antes y después del commit aprobadas. Nuevos casos bd2837a y 9037247: cuota local simulada, conservación del marcador, rechazo de escritura pendiente, recuperación concurrente/repetida, exclusión Web Locks, cifrado legado v1 sintético y rechazo de marcador inconsistente. Sintaxis comprobada; CI pendiente. No equivale a cuota física, respaldo histórico real ni auditoría criptográfica. Se conserva el bloqueo de cotejo literal de los 250 puntos; no se certifican individualmente. Sin cambios de producción en esta fase.

## Validación de fase 21
Ejecución #53 (46904574447), logs consultados directamente: 42/42 Playwright aprobadas en 27.2 s, conclusión success. Casos 38–40 confirman cuota local simulada y recuperación repetida, exclusión Web Locks y lectura v1 sintética/rechazo de marcador inconsistente. Regresión anterior aprobada. Advertencia de deprecación del runtime Node 20 de acciones v4, sin fallo de ejecución. Pendientes cotejo literal individual, validación funcional documentada y límites de cuota física/archivos históricos reales. No se declara cierre definitivo.

## Fase 22 — cierre condicionado
Evidencia #53: Node 22.23.5, 68 + 144 casos; Chromium 42/42 en 27.2 s; total 254/254. Se verificaron las 250 filas consecutivas y las 25 áreas de la matriz, pero no se recuperó el texto literal original: cotejo individual bloqueado. El usuario marcó 13/13 apartados en la lista interactiva; no consta dispositivo, versión ni evidencia por caso, por lo que se registra como lista marcada, no certificación de ejecución manual. Riesgos residuales: cuota física y cortes eléctricos no ensayados; respaldo histórico real no ensayado; pestañas con código antiguo; revisión criptográfica integral pendiente M2. CI usa Node 22 para suites; checkout/setup-node v4 emiten advertencia de runtime Node 20, sin fallo. No se cambia dependencia sin validar versión y permisos; actualizar en intervención separada. No se detectó nueva incidencia reproducible de producción. Regresión por push, resultado pendiente. Sin correlativos, fusión ni despliegue.

## Fase 23
Ejecución #59 (46905505045), job 143546445636, logs directos: 68 + 144 Node, 42/42 Chromium en 26.8 s, total 254/254, success. Advertencias Node20 forzado a Node24 y punycode. Commit fa6389e7 actualiza checkout y setup-node a v7, deshabilita caché automática, conserva Node22, Playwright 1.56.1, permisos read y rama exclusiva; nueva regresión pendiente. Consulta de antecedentes localiza propuesta original de 02-12-2026 03:02 UTC pero no devuelve sus 250 enunciados; cotejo sigue abierto. No existe confirmación inequívoca de ejecución manual con versión/dispositivo; checklist no basta. Dictamen: cierre definitivo no autorizado, sin cambios funcionales, correlativos, fusión ni despliegue.

## Fase 24 — dictamen consolidado
Evidencia directa: [ejecución 63](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/46906026975), commit f981062, job 143548309263, conclusión success. Logs: 68 pruebas de auditoría y 144 de formularios satisfactorias, 42 passed (27.3s), total 254/254. Checkout/setup-node v7 aprobados; no aparece advertencia de obsolescencia Node20 en los registros consultados. Un intento inicial de curl falló durante la espera de arranque prevista; servidor y pruebas posteriores exitosos. CI restringido a rama de auditoría, permisos contents: read, sin despliegue.

| Condición | Dictamen |
|---|---|
| Regresión automatizada del código y CI | Aprobada para commit f981062 |
| Corrección transaccional y recuperación | Verificada en escenarios automatizados, no cortes físicos |
| Compatibilidad anterior | v1 sintético verificado; archivos históricos reales pendientes |
| 250 requisitos originales | 250 posiciones registradas; cotejo literal individual no acreditado |
| Validación manual | Pendiente confirmación explícita de ejecución, dispositivo y resultados |
| Seguridad integral | Pendiente M2 |

Dictamen: se aprueba la regresión automatizada y se consolida el cierre documental condicionado; no procede aprobar definitivamente M1 bajo sus criterios originales. No se modifica código funcional ni CI en fase 24. No se introducen correlativos, no se fusiona con main ni se publica. Para resolver el cierre se requiere aportar el listado original y el registro de validación manual, o aprobar explícitamente una modificación de los criterios de cierre sin presentar los requisitos pendientes como certificados. Los commits documentales posteriores pueden disparar CI; no se atribuye a ellos el resultado de la ejecución 63.

## Aprobación expresa del usuario — cierre condicionado M1
El usuario aprueba el cierre condicionado de RC1 M1 sin certificar requisitos pendientes y solicita preparar M2: Seguridad, cifrado y protección de datos. Referencia técnica: ejecución 63, 254/254. Permanecen abiertos el cotejo literal de los 250 requisitos y la confirmación de validación manual; se trasladarán con trazabilidad, sin declararlos aprobados. No autoriza fusión con main, publicación ni incorporación de correlativos. Esta aprobación no autoriza uso de datos reales ni implementación de M2 todavía.
