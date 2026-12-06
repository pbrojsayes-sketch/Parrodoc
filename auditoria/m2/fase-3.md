# Fase 3 — primera intervención

Autorización expresa 2026-12-02; cierre condicionado fase 2 a721c3c. CI102 269/269 referencia. Implementación inicial f5601fe y caché 5122c67; 270 pruebas previstas, no acreditadas todavía. Migración V3 desactivada. No publicar ni fusionar.

| Nº | Requisito literal | Estado | Evidencia / trabajo |
|---|---|---|---|
| 051 | Impedir el almacenamiento de claves sin protección en localStorage. | En revisión | Inspeccionar todas escrituras localStorage |
| 052 | Impedir la persistencia de claves de descifrado sin protección en IndexedDB. | En revisión | Inspeccionar IDB y respaldos |
| 053 | Limitar la exposición de material criptográfico en memoria. | En revisión | Reducir referencias y temporales; pendiente |
| 054 | Eliminar las referencias accesibles a las claves al bloquear la aplicación. | En revisión | lockVault elimina vaultKey; nueva prueba pendiente |
| 055 | Invalidar operaciones asíncronas pertenecientes a sesiones anteriores. | En revisión | Auditar epoch y operaciones pendientes |
| 056 | Impedir la reutilización de sesiones cerradas. | En revisión | Auditar reapertura y referencias antiguas |
| 057 | Utilizar claves CryptoKey no exportables cuando sea técnicamente posible. | En revisión | derive no exportable; CI previo |
| 058 | Impedir la aparición de claves y contraseñas en registros de diagnóstico. | En revisión | Auditar diagnósticos |
| 059 | Evaluar la separación de claves según su finalidad criptográfica. | En revisión | V3 HKDF experimental; integración pendiente |
| 060 | Documentar las limitaciones del borrado seguro de memoria en JavaScript. | Verificado documental | JS GC no garantiza borrado físico; CryptoKey opaca; documentado |
| 061 | Verificar la creación y el desbloqueo del archivo protegido. | En revisión | CI102 creación/desbloqueo |
| 062 | Rechazar contraseñas incorrectas sin modificar los datos. | En revisión | CI102 clave errónea; comprobar no escritura |
| 063 | Incorporar retrasos progresivos ante intentos fallidos, sin eliminar registros. | En revisión | Actual 5 intentos/60s; diseñar progresivo sin afectar creación |
| 064 | Impedir autenticaciones simultáneas incompatibles. | En revisión | busy local y CAS; revisar pestañas |
| 065 | Permitir las seis operaciones ordinarias aprobadas durante una sesión válida. | En revisión | Inventariar seis operaciones |
| 066 | Exigir autenticación adicional para las diez operaciones sensibles aprobadas. | En revisión | Inventariar diez; faltan operaciones futuras |
| 067 | Vincular cada autorización adicional a la operación concreta que la solicita. | En revisión | Diseñar autorización de uso único por operación |
| 068 | Invalidar autorizaciones adicionales al cancelar, bloquear o cambiar de sesión. | En revisión | Invalidación por sesión y cancelación pendiente |
| 069 | Verificar la autenticación y las operaciones sensibles sin conexión. | En revisión | Pruebas offline específicas pendientes |
| 070 | Documentar que los límites locales de intentos no impiden ataques offline contra copias del archivo. | Verificado documental | Retardo local eludible con copia offline; documentado |
| 071 | Mantener disponible el bloqueo manual. | En revisión | lockNow existente |
| 072 | Establecer el bloqueo predeterminado tras 10 minutos de inactividad. | En revisión | 600000 ms implementado; CI pendiente |
| 073 | Permitir configurar el tiempo de inactividad desde el panel de seguridad. | En revisión | Panel configurable pendiente |
| 074 | Establecer el bloqueo después de un minuto al abandonar o minimizar la aplicación. | En revisión | 60000 ms implementado; CI pendiente |
| 075 | Comprobar el tiempo transcurrido al regresar desde una suspensión del sistema. | En revisión | Comprobar antes de actividad y pageshow; suspensión real pendiente |
| 076 | Ocultar registros, búsquedas e historiales al bloquear. | En revisión | Auditar todas vistas |
| 077 | Eliminar de la interfaz las vistas previas y fotografías confidenciales. | En revisión | Auditar fotos y previews |
| 078 | Gestionar de manera segura los formularios con modificaciones no guardadas. | En revisión | Definir descarte seguro y aviso sin persistir texto plano |
| 079 | Cancelar o invalidar operaciones pendientes de sesiones anteriores. | En revisión | Auditar pendingLock y epoch |
| 080 | Coordinar el bloqueo y la invalidación de sesiones entre pestañas cuando corresponda. | En revisión | Diseñar coordinación entre pestañas sin transmitir secretos |

Limitaciones: JavaScript no garantiza sobrescritura de memoria ni recolección inmediata; no prometer borrado seguro. Los retrasos locales no limitan ataques offline sobre copias. Bloqueo durante busy sigue diferido; revisar invalidación inmediata y limpieza integral. No se activa migración ni se cambia KDF/formato. Pendientes trasladados 036,040,044,049 requieren diseño de integración y presupuesto de claves; no cerrados.

## Segunda intervención
CI108 270/270 (58 Playwright, 37.8s). Cambios a7d105a: ocultación durante busy, limpieza al terminar, guard identidad clave en photoRead, cancelación unlock y retraso local progresivo desde tercer fallo 1,2,4...60s. No se garantiza cancelación de transacciones ya confirmadas ni borrado físico; reauth y otras rutas async pendientes. 272 pruebas previstas.

| Nº | Estado y evidencia |
|---|---|
| 51 | Parcial: escrituras localStorage config, fecha; no clave observada |
| 52 | Parcial: vault y fotos cifrados; auditar todas rutas |
| 53 | Parcial: referencias temporales permanecen durante busy |
| 54 | Parcial: CI108 normal; limpieza ampliada pendiente |
| 55 | Parcial: guard photoRead y unlock; resto pendiente |
| 56 | Parcial: identidad CryptoKey; sin epoch global |
| 57 | Verificado: derive false y CI108 |
| 58 | Parcial: revisar errores y logs |
| 59 | Parcial: HKDF V3 aislado |
| 60 | Verificado documental |
| 61 | Verificado CI108 |
| 62 | Parcial: nueva prueba archivo intacto |
| 63 | Implementado local unlock; CI pendiente; reauth pendiente |
| 64 | Parcial busy y CAS |
| 65 | En revisión |
| 66 | En revisión |
| 67 | En revisión |
| 68 | Parcial limpieza pending |
| 69 | En revisión |
| 70 | Verificado documental |
| 71 | Verificado CI108 |
| 72 | Verificado CI108 |
| 73 | Pendiente |
| 74 | Parcial CI108 límites; visibilidad real pendiente |
| 75 | Parcial retorno simulado |
| 76 | Parcial limpieza ampliada |
| 77 | Parcial limpieza ampliada |
| 78 | Pendiente política descarte |
| 79 | Parcial bloqueo diferido y guard |
| 80 | Pendiente coordinación |
## Tercera intervención (parcial)
CI111 272/272, 60 Playwright 34.8s. e3fdb17: canal local manual solo mensaje lock; retraso reauth comparte fórmula, contadores separados; storageAuth comprueba identidad y raw después de verificar. No se completa auditoría universal ni cancelación busy. Autorizaciones propuestas no implementadas; consumo único por acción y objeto, revocación en cancelación/bloqueo/cambio de sesión; no persistir ni transmitir. 273 pruebas previstas. Sin migración V3 ni publicación.

| Nº | Evidencia actual |
|---|---|
| 51 | Parcial: inventario localStorage previo, sin clave directa |
| 52 | Parcial: IDB cifrado, falta revisión exhaustiva |
| 53 | Parcial: busy conserva referencias |
| 54 | Verificado CI111 referencia principal |
| 55 | Parcial: photoRead y storageAuth |
| 56 | Parcial: identidad de clave |
| 57 | Verificado CI111 |
| 58 | Parcial: diagnósticos pendientes |
| 59 | Parcial: V3 aislado |
| 60 | Verificado documental |
| 61 | Verificado CI111 |
| 62 | Verificado CI111 archivo intacto |
| 63 | Parcial: progresión CI111 y reauth nueva pendiente |
| 64 | Parcial: busy/CAS |
| 65 | En revisión |
| 66 | En revisión |
| 67 | Diseño: autorización en memoria, identidad de sesión, acción y objeto, caducidad propuesta 60s, consumo atómico antes de efecto |
| 68 | Parcial: revocación por bloqueo prevista |
| 69 | En revisión |
| 70 | Verificado documental |
| 71 | Verificado CI111 |
| 72 | Verificado CI111 |
| 73 | Pendiente |
| 74 | Parcial: límites simulados |
| 75 | Parcial: suspensión real pendiente |
| 76 | Parcial: limpieza CI111, busy pendiente |
| 77 | Parcial: limpieza CI111 |
| 78 | Pendiente |
| 79 | Parcial: guard en storageAuth, resto pendiente |
| 80 | Implementado BroadcastChannel manual; CI pendiente; no fallback ni bloqueo automático propagado |
## Cuarta intervención parcial
Última ejecución visible CI111 272/272; CI de 273 no visible. 8b86717: WeakMap efímero, generación revocada incluso busy, identidad de clave/raw, acción y objeto, caducidad monotónica 60s, consumo antes de continuar restauración y limpieza de residuos. No cubre otras operaciones sensibles ni garantiza cancelación después del consumo; no es frontera contra JS hostil. Propagación automática por BroadcastChannel sin fallback. 274 pruebas previstas, no ejecutadas aquí.

| Nº | Evidencia |
|---|---|
| 51 | Parcial inventario previo |
| 52 | Parcial inventario previo |
| 53 | Parcial busy |
| 54 | CI111 verificado |
| 55 | Parcial photoRead/storageAuth |
| 56 | Parcial generación de autorización |
| 57 | CI111 verificado |
| 58 | Pendiente diagnósticos |
| 59 | V3 aislado |
| 60 | Documentado |
| 61 | CI111 verificado |
| 62 | CI111 verificado |
| 63 | Parcial fórmula común |
| 64 | Parcial CAS |
| 65 | En revisión |
| 66 | Parcial dos rutas |
| 67 | Implementado parcial WeakMap acción/objeto/sesión |
| 68 | Implementado revocación al solicitar bloqueo; CI pendiente |
| 69 | En revisión |
| 70 | Documentado |
| 71 | CI111 verificado |
| 72 | CI111 verificado |
| 73 | Pendiente |
| 74 | Parcial propagación automática |
| 75 | Parcial suspensión real |
| 76 | Parcial busy |
| 77 | Parcial limpieza |
| 78 | Pendiente |
| 79 | Parcial generación y guard; no universal |
| 80 | Parcial canal manual/automático, sin fallback |
## Quinta intervención parcial
CI consultado: último visible 111, 272/272; 273/274 no visibles. 1f5807f: fotoWrite captura clave/raw y comprueba pendingLock antes de put; miniRead rechaza resultado obsoleto incluso caché; JSON verifica sesión antes de descarga. No revierte transacciones ya confirmadas. Inventario estático de escrituras localStorage sin exportKey directo; configuración institucional sigue en claro. Prueba nueva de bloqueo pendiente antes de escritura; 275 previstas. No se completó cobertura universal, fallback ni integración restante de autorizaciones.

| Nº | Evidencia |
|---|---|
| 51 | Parcial inventario localStorage: configuración, fecha y legado; sin exportKey directo |
| 52 | Parcial IDB pendiente exhaustivo |
| 53 | Parcial referencias durante busy |
| 54 | CI111 verificado referencia principal |
| 55 | Parcial guardas foto/miniatura/JSON |
| 56 | Parcial identidad sesión |
| 57 | CI111 verificado |
| 58 | Pendiente diagnóstico |
| 59 | V3 aislado |
| 60 | Documentado |
| 61 | CI111 verificado |
| 62 | CI111 verificado |
| 63 | Parcial fórmula común |
| 64 | Parcial CAS |
| 65 | En revisión |
| 66 | Parcial dos rutas |
| 67 | Parcial WeakMap |
| 68 | Parcial revocación |
| 69 | En revisión |
| 70 | Documentado |
| 71 | CI111 verificado |
| 72 | CI111 verificado |
| 73 | Pendiente |
| 74 | Parcial propagación |
| 75 | Parcial suspensión |
| 76 | Parcial busy |
| 77 | Parcial miniaturas y fotos |
| 78 | Pendiente |
| 79 | Parcial guardas nuevas |
| 80 | Parcial canal sin fallback |
## Sexta intervención parcial
Evidencia aportada por titular: capturas ejecución 120 exitosa, rama rc1-m2-seguridad, cierre quinta intervención; 63 passed (35.7s). Total 275 según workflow (68+144+63), las primeras dos cantidades inferidas de suites configuradas y éxito global; no logs directos actuales. Capturas también muestran 117–119 exitosas. La API anterior no reflejaba estas ejecuciones; causa no confirmada. 2c621ed: fallback storage con UUID no secreto, guarda opcional antes de put y comprobación tras persistRows, miniRead vacío protegido. No revierte commits previos al bloqueo; fallback depende de almacenamiento disponible. 277 pruebas previstas, sintaxis comprobada. Autorizaciones restantes y auditoría universal pendientes. Sin migración ni publicación.

| Nº | Evidencia |
|---|---|
| 51 | Parcial inventario; señal aleatoria no secreta |
| 52 | Parcial IDB |
| 53 | Parcial busy |
| 54 | Verificado CI111 referencia principal |
| 55 | Parcial guardas registros/fotos/JSON |
| 56 | Parcial identidad y generación |
| 57 | Verificado CI111 |
| 58 | Pendiente diagnósticos |
| 59 | V3 aislado |
| 60 | Documentado |
| 61 | Verificado CI111 |
| 62 | Verificado CI111 |
| 63 | Parcial fórmula común |
| 64 | Parcial CAS |
| 65 | En revisión |
| 66 | Parcial dos rutas |
| 67 | Parcial autorización CI120 exitosa, prueba negativa |
| 68 | Parcial revocación CI120 |
| 69 | En revisión |
| 70 | Documentado |
| 71 | Verificado CI111 |
| 72 | Verificado CI111 |
| 73 | Pendiente |
| 74 | Parcial propagación |
| 75 | Parcial suspensión |
| 76 | Parcial busy |
| 77 | Parcial foto/miniatura CI120 |
| 78 | Pendiente |
| 79 | Parcial nueva guarda transaccional |
| 80 | Parcial canal y fallback implementado; nueva prueba pendiente |
## Séptima intervención parcial
API sigue mostrando CI111; evidencia CI120 aportada conserva 275; 277 no confirmadas. 9e6a067 integra autorización de uso único tras reautenticación en corrección y anulación, captura raw/clave/generación y revoca epochs de vistas y respaldo verificado al solicitar bloqueo busy. No limpia toda memoria durante busy ni garantiza cancelación de operaciones ya confirmadas. derive importa y deriva claves no exportables; inventario exhaustivo IDB/diagnósticos pendiente. Prueba de caducidad simulada y revocación busy; 278 previstas, sintaxis comprobada. Tres de diez operaciones sensibles integradas más limpieza técnica. Sin migración ni publicación.

| Nº | Evidencia |
|---|---|
| 51 | Parcial inventario local previo |
| 52 | Parcial IDB |
| 53 | Parcial clave retenida busy |
| 54 | Verificado CI111 referencia principal |
| 55 | Parcial guardas y epochs |
| 56 | Parcial identidad/generación |
| 57 | Verificado derive no exportable CI111 |
| 58 | Pendiente diagnóstico exhaustivo |
| 59 | V3 aislado |
| 60 | Documentado |
| 61 | Verificado CI111 |
| 62 | Verificado CI111 |
| 63 | Parcial fórmula común |
| 64 | Parcial CAS/busy |
| 65 | En revisión |
| 66 | Parcial cuatro rutas, dos de diez más restauración y limpieza (tres de diez) |
| 67 | Parcial correct/annul/restore/clean |
| 68 | Parcial revocación busy y caducidad simulada |
| 69 | En revisión |
| 70 | Documentado |
| 71 | Verificado CI111 |
| 72 | Verificado CI111 |
| 73 | Pendiente |
| 74 | Parcial propagación |
| 75 | Parcial suspensión |
| 76 | Parcial epochs tempranos |
| 77 | Parcial epochs y ocultación |
| 78 | Pendiente |
| 79 | Parcial guardas |
| 80 | Parcial fallback CI pendiente |
## Octava intervención parcial
Evidencia del titular: ejecución 126 exitosa, rama rc1-m2-seguridad, 66 passed (42.0s), 278 total inferido de workflow 68+144+66. Capturas 123–126 exitosas; no logs directos completos. Commit e50ebbc integra storageAuth/consumo en configuración, respaldos JSON/pdoc y CSV de archivo documental; limpia listas, vistas de impresión y campos password durante busy. Inventario estático index.html: put de ciphertext fotos/miniaturas/archivo, UUID revisión, marcador restore-config con raw cifrado y config clara; no CryptoKey directo observado. localStorage configuración clara, fecha, señal aleatoria y recuperación config; sin exportKey ni console directo observado. No demuestra ausencia universal de exposición. Nueva prueba offline reauth, 279 previstas. Las pruebas heredadas que usan UI de respaldo/config/CSV pueden necesitar adaptación al nuevo prompt; CI pendiente. No se certifica cobertura completa ni se activa V3. Sin publicación.

| Nº | Evidencia |
|---|---|
| 51 | Parcial: inventario escrituras localStorage configuración, fecha, señal, legado; sin clave directa |
| 52 | Parcial: IDB encrypted contiene ciphertext, revisión, marcador config; sin CryptoKey directo en put revisados |
| 53 | Parcial: referencias durante busy |
| 54 | Verificado CI111 referencia principal |
| 55 | Parcial guardas y epochs |
| 56 | Parcial identidad/generación |
| 57 | Verificado derive no exportable CI111 |
| 58 | Parcial: sin console ni exportKey directo en index inspeccionado; no auditoría de dependencias |
| 59 | V3 aislado |
| 60 | Documentado |
| 61 | Verificado CI111 |
| 62 | Verificado CI111 |
| 63 | Parcial fórmula común |
| 64 | Parcial CAS/busy |
| 65 | En revisión |
| 66 | Parcial seis de diez rutas existentes integradas; pruebas UI pendientes |
| 67 | Parcial correct/annul/restore/clean/institution/backup/csv |
| 68 | Parcial caducidad y revocación CI126 |
| 69 | Parcial nueva prueba offline pendiente |
| 70 | Documentado |
| 71 | Verificado CI111 |
| 72 | Verificado CI111 |
| 73 | Pendiente |
| 74 | Parcial propagación |
| 75 | Parcial suspensión |
| 76 | Parcial limpieza anticipada |
| 77 | Parcial limpieza anticipada |
| 78 | Pendiente |
| 79 | Parcial guardas |
| 80 | Parcial fallback CI126 exitoso según evidencia global |
### Corrección de regresión de octava intervención
Capturas del titular: CI127 y CI128 fallidas; CI128 muestra 66/67 Playwright en 35.2s, total inferido 278/279. Fallo recuperacion-ui.spec.cjs:102, backupConfig().parish sobre null. Inspección confirma ausencia de manejador de prompt en la prueba de concurrencia institucional tras introducir reautenticación. fd2f247 añade respuesta con credencial ficticia y espera explícita de configuración inicial; conserva comprobación de exclusión concurrente. Sintaxis comprobada, regresión pendiente. No cambia código funcional ni estados acreditados 051–080. Última regresión íntegra CI126 (278). Sin migración, fusión ni publicación.


## Recuperación de intervención interrumpida — CI131
Verificación directa de logs: CI131 (46950363665), commit 4d5ada5, suites Node y formularios exitosas; Playwright 66/67 en 43.5s. Falló exclusivamente bloqueo de configuración institucional concurrente (línea 104, config null). fd2f247 había adaptado otra prueba. 7971b43 corrige la prueba afectada con reautenticación, espera de configuración inicial, handlers acotados y liberación en finally. CI132 (46998141386) iniciada; resultado pendiente al registrar esta evidencia. No se eleva ningún requisito a completo.

| Nº | Evidencia individual adicional CI131 |
|---|---|
| 51 | Parcial; sin nueva prueba de almacenamiento de claves |
| 52 | Parcial; integridad IndexedDB aprobada, inventario exhaustivo pendiente |
| 53 | Parcial; referencias durante busy pendientes |
| 54 | Prueba 41 de limpieza y rechazo de clave anterior aprobada |
| 55 | Parcial; pruebas 41, 45 y 47 aprobadas |
| 56 | Parcial; pruebas 41 y 48 aprobadas |
| 57 | Prueba 35 Web Crypto aprobada; conserva evidencia previa |
| 58 | Parcial; sin nueva auditoría de diagnósticos |
| 59 | V3 aislado: pruebas 30–33 y 50–54 aprobadas |
| 60 | Sin cambio documental |
| 61 | Conserva evidencia previa; prueba 42 aprobada |
| 62 | Prueba 42 retrasos y archivo intacto aprobada |
| 63 | Parcial; pruebas 42 y 49 aprobadas |
| 64 | Parcial; pruebas 3, 47 y 63 aprobadas; 64 fallida |
| 65 | En revisión; sin acreditación nueva |
| 66 | Parcial; recuperación 55–56 aprobada; configuración concurrente pendiente |
| 67 | Parcial; prueba 44 aprobada, no cobertura universal |
| 68 | Parcial; prueba 48 caducidad y revocación aprobada |
| 69 | Parcial; prueba 49 autenticación adicional offline y rechazo aprobada |
| 70 | Sin cambio documental |
| 71 | Conserva evidencia previa; prueba 40 aprobada |
| 72 | Conserva evidencia previa; prueba 40 aprobada |
| 73 | Pendiente |
| 74 | Parcial; pruebas 40 y 43 aprobadas |
| 75 | Parcial; retorno simulado, prueba 40 aprobada |
| 76 | Parcial; prueba 41 aprobada, limpieza universal pendiente |
| 77 | Parcial; pruebas 41 y 45 aprobadas |
| 78 | Pendiente |
| 79 | Parcial; pruebas 45, 47 y 48 aprobadas; 64 fallida |
| 80 | Parcial; pruebas 43 y 46 de coordinación y fallback aprobadas |

Sin correlativos, migración principal, fusión ni publicación.

## Continuación tras recuperación CI132–133
CI132 y CI133 exitosas; logs directos CI133 (46998186909): 68+144+67=279 pruebas aprobadas, Playwright 33.5s; prueba 64 de concurrencia institucional aprobada (897ms). Evidencias 064, 066 y 079: se elimina la regresión específica, mantienen estado parcial. Evidencias 051–063, 065, 067–078 y 080 conservan el alcance individual anterior. db37a24 añade autorización de uso único ligada al conjunto de filas del CSV administrativo, exclusión busy y manejo de bloqueo pendiente; 34a6015 añade prueba de cancelación, contraseña incorrecta y descarga autorizada. Evidencias 066, 067 y 069: integración adicional implementada, validación pendiente; no se acredita cobertura universal. 280 pruebas previstas. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: índice PDF administrativo
CI136 (46998578103) exitosa: 68+144+68=280 pruebas; Playwright 37.1s. Prueba CSV administrativo aprobada (385ms). Evidencia 066: integración CSV administrativo verificada; 067: consumo ligado a filas verificado por ruta; 069: conserva evidencia previa de autenticación offline, no se amplía a PDF sin prueba. b91768f protege preparación del índice PDF con autorización de uso único y exclusión busy; dc7e5c1 prueba cancelación, contraseña incorrecta, preparación autorizada y limpieza al bloquear. Evidencias 066, 067, 076, 077: ampliación pendiente de CI, sin acreditar impresión final ni cobertura universal. Restantes evidencias 051–080 conservan estado individual anterior. 281 pruebas previstas. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: purga inmediata durante bloqueo pendiente
CI139 (46999004918) exitosa, logs directos: 68+144+69=281 pruebas aprobadas, Playwright 58.6s. Prueba PDF administrativo aprobada (752ms). Evidencias 066 y 067: preparación PDF verificada; no acredita impresión final. 076 y 077: limpieza al finalizar bloqueo verificada para PDF. ca33d65 corrige limpieza durante bloqueo ocupado: elimina buffers reales rpPrint y daPrintArea, vistas de historial, fichas, resultados, miniaturas y clases de impresión; edb59e5 añade prueba de purga inmediata antes de finalizar busy. Evidencias 075, 076, 077 y 079: ampliación implementada, pendiente de CI; no acredita borrado físico de memoria ni cancelación de trabajos enviados al sistema operativo. Restantes evidencias 051–080 conservan alcance anterior. 282 pruebas previstas. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: ciclo de vida criptográfico y verificación tardía
CI141 y CI142 exitosas; logs CI142 (46999278932): 68+144+70=282 pruebas aprobadas, Playwright 37.9s; prueba de purga inmediata aprobada (231ms). Evidencias 075, 076, 077 y 079: purga de vistas y buffers verificada durante bloqueo pendiente; no acredita eliminación física de memoria. 889d1bf limpia con fill(0) el buffer UTF-8 de contraseña tras importar PBKDF2 incluso ante error, libera referencia a clave intermedia en finally; preserva parámetros y formato. Verificación de respaldo captura clave, archivo, generación y configuración y comprueba vigencia antes de publicar datos verificados. d05270e añade pruebas de limpieza de buffer y carrera de bloqueo durante verificación. Evidencias 054, 055, 056, 057, 075, 076, 077 y 079: ampliación pendiente de CI; no acredita destrucción física de CryptoKey ni cadenas JS. Restantes evidencias 051–080 mantienen alcance anterior. 284 pruebas previstas. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: buffers descifrados y revocación fotográfica
CI144 y CI145 exitosas; logs CI145 (47000389597): 68+144+72=284 pruebas aprobadas, Playwright 35.7s. Limpieza de contraseña (131ms) y verificación tardía de respaldo (242ms) aprobadas. Evidencias 054–057, 075–077 y 079: se acredita únicamente alcance de esas dos pruebas. 263a484 centraliza el descifrado JSON en m2DecryptJSON, limpia el buffer mutable en finally incluso ante JSON inválido o guardia revocada, integra archivo principal, respaldo JSON, bloques PDOC, fotos y miniaturas; libera referencias locales de claves de respaldo y descarta texto de lectura en finally. No modifica parámetros criptográficos ni formatos. ce6bb0b añade dos pruebas: limpieza en éxito/error/revocación y descifrado fotográfico tardío. Evidencias 053, 054, 055, 056, 057, 075, 076, 077 y 079: ampliación implementada, pendiente de CI; no acredita eliminación de cadenas JS ni objetos ya parseados ni memoria interna Web Crypto. Restantes 051–080 conservan alcance individual anterior. 286 pruebas previstas. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: buffers de cifrado y consolidación de evidencias
CI147 y CI148 exitosas; logs CI148 (47000777526): 68+144+74=286 pruebas aprobadas, Playwright 39.5s. Buffer descifrado (63ms) y revocación fotográfica (217ms) aprobados. 58216b6 centraliza las cinco rutas de cifrado JSON en m2EncryptJSON; limpieza del buffer mutable en finally, guardas antes y después del cifrado cuando existe sesión activa en fotos, miniaturas y respaldos; seal conserva guardas de sus llamadores y compatibilidad. 3d7c8de añade pruebas de limpieza en éxito/error/revocación y escritura fotográfica tardía. 288 pruebas previstas, pendientes de CI. No garantiza borrado físico de memoria, cadenas u objetos JS.

| Nº | Evidencia consolidada y pendiente |
|---|---|
| 051 | Parcial: inventario localStorage, sin clave directa observada; falta cobertura exhaustiva. |
| 052 | Parcial: vault/fotos cifrados; falta inventario exhaustivo IDB. |
| 053 | Parcial: limpieza contraseña CI145 y descifrado CI148; cifrado pendiente CI. |
| 054 | Parcial: referencia principal y revocación verificadas, referencias locales auditadas parcialmente. |
| 055 | Parcial: guardas de sesión y fotos CI148; cifrado tardío pendiente. |
| 056 | Parcial: identidad y generación, rechazo de referencias antiguas probado; no universal. |
| 057 | Verificado para derive: AES-GCM no exportable, CI145/148. |
| 058 | Pendiente auditoría exhaustiva diagnósticos. |
| 059 | Parcial: separación experimental V3 aislada, sin migración. |
| 060 | Verificado documental: límites memoria JS. |
| 061 | Verificado creación/desbloqueo en regresión CI148. |
| 062 | Verificado rechazo sin modificar archivo en regresión CI148. |
| 063 | Parcial: retardo progresivo local y reautenticación; falta cobertura integral. |
| 064 | Parcial: busy/CAS, bloqueo institucional concurrente CI133. |
| 065 | Pendiente inventario explícito de seis operaciones ordinarias. |
| 066 | Parcial: rutas ya integradas incluidas CSV y preparación PDF administrativo; impresión final pendiente. |
| 067 | Parcial: WeakMap, acción/objeto/generación; restantes rutas pendientes. |
| 068 | Parcial: caducidad, consumo y bloqueo probados; cancelaciones restantes pendientes. |
| 069 | Parcial: reautenticación offline probada; no todas rutas. |
| 070 | Verificado documental: límites locales no impiden ataque offline. |
| 071 | Verificado bloqueo manual en regresión. |
| 072 | Verificado tiempo predeterminado en pruebas simuladas. |
| 073 | Pendiente configuración del tiempo de inactividad. |
| 074 | Parcial: umbral de visibilidad simulado; falta validación dispositivo real. |
| 075 | Parcial: retorno simulado; suspensión real pendiente. |
| 076 | Parcial: purga de vistas CI142; cobertura integral pendiente. |
| 077 | Parcial: purga inmediata CI142 y revocación foto CI148; no borrado físico. |
| 078 | Pendiente política integral de formularios sin guardar. |
| 079 | Parcial: guardas, respaldo tardío CI145 y descifrado tardío CI148; cifrado pendiente. |
| 080 | Parcial: BroadcastChannel y fallback probados; escenarios restantes pendientes. |

Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: requisitos 058 y 073; ruta de cierre
CI150 y CI151 exitosas; logs CI151 (47001445491): 68+144+76=288 pruebas aprobadas, Playwright 39.3s. Pruebas de buffer de cifrado (75ms) y escritura fotográfica tardía (240ms) aprobadas. Evidencias 053, 055, 076, 077, 079: se amplía alcance verificado, no cobertura universal. 235a792 incorpora panel de seguridad con 2/5/10 minutos (10 predeterminado, máximo conservador), preferencia local no secreta, validación, sincronización por storage y segundo plano fijo en 60s. Reemplaza exposición directa de e.message por catálogo de mensajes estáticos y categorías seguras; inspección estática index.html sin console.* ni stack explícito, no cubre dependencias, consola del navegador ni todos los diagnósticos dinámicos. 079752d añade pruebas de persistencia y límites de inactividad y filtrado de errores. 290 pruebas previstas, pendientes de CI. Evidencia 058 y 073: implementadas parcialmente, no verificadas hasta CI; 051 añade preferencia no secreta; 072,074,075,080 pendientes regresión de ajuste. Sin cambios de formatos, migración, correlativos, main o publicación.

### Ruta de cierre de fase 3 (orden propuesto, no certificación)
1. Validar CI de esta intervención, corregir regresiones, probar sincronización de preferencia entre pestañas, bloqueo durante edición y diagnóstico en rutas reales (058,073,072,074,075,080).
2. Recuperar listado original aprobado de seis operaciones ordinarias y diez sensibles; inventariar cada ruta real, cubrir las faltantes, en particular impresión final/reimpresión si corresponden, y probar acción/objeto, caducidad, cancelación, revocación y operación sin conexión (065–069).
3. Política de modificaciones sin guardar: bloqueo manual, automático, remoto y suspensión, descarte seguro, aviso, no persistencia de texto plano; pruebas de formularios y recuperación (078,075–079).
4. Inventario exhaustivo de persistencia localStorage/IndexedDB, diagnósticos, claves y referencias; verificar ausencia de secretos, compatibilidad y separación de claves sin activar V3 (051–059).
5. Revisar concurrencia, límites progresivos y sesiones entre pestañas, operaciones pendientes y regresión offline, incluyendo casos de navegador sin APIs y transacciones ya confirmadas (063,064,068,069,074–080).
6. Validación real en navegador/escritorio y Android instalado con suspensión y retorno, pérdida de red, bloqueo y recuperación con datos ficticios; registrar limitaciones, no extrapolar simulaciones (074,075,078,080).
7. Matriz final 051–080: evidencia individual con commit, prueba y ejecución; cerrar únicamente lo acreditado, documentar excepciones y dependencias de fases posteriores. Mantener rama aislada y solicitar aprobación antes de avanzar de fase.

## Intervención siguiente: validación inicial del paso 1 y recuperación del inventario aprobado
CI153 y CI154 exitosas; logs CI154 (47002114723): 68+144+78=290 aprobadas, Playwright 46.2s; configuración de inactividad (356ms) y diagnóstico seguro (93ms). Evidencia 073: configuración y persistencia verificadas; sincronización/autorización adicional pendiente nueva CI. 058: catálogo verificado por unidad, todavía faltaban cuatro referencias err.message; 78acfd5 sustituye esas referencias y exige reautenticación de uso único al cambiar el tiempo de bloqueo, verifica preferencia anterior y rechaza concurrencia detectada (no CAS atómico entre pestañas). e6682e8 adapta prueba existente y añade pruebas de cancelación, contraseña incorrecta, sincronización y diagnóstico en handler con fallo inyectado. 292 previstas. 051 preferencia no secreta; 066–068 autorización nueva pendiente CI; 080 sincronización pendiente CI. Resto conserva alcance anterior.

### Inventario exacto aprobado recuperado de la conversación del 2 de diciembre de 2026
Requisito 065, seis ordinarias (sesión válida; no añadir reautenticación):
| Operación | Ruta a verificar individualmente |
|---|---|
| Crear registros | Archivo sacramental/administrativo |
| Consultar registros | Archivo y recuperación |
| Consultar fotografías | photoRead y visor |
| Realizar búsquedas | búsquedas sacramental, administrativa y global |
| Expedir documentos | issueCommit |
| Reimprimir documentos vigentes | rpConfirm, vigencia e historial |

Requisito 066, diez sensibles:
| Operación | Estado de inventario |
|---|---|
| Corregir registros archivados | revConfirm, autorización integrada |
| Anular documentos expedidos | anConfirm, integrada |
| Modificar configuración institucional | storageAuth institution, integrada |
| Generar respaldos completos | JSON/PDOC, integrada |
| Restaurar respaldos | restore, integrada |
| Exportar información confidencial a CSV | admin-csv/csv, integrada |
| Cambiar contraseña maestra | Sin ruta identificada en index.html; pendiente |
| Cambiar configuración de seguridad | security-config, nueva integración pendiente CI |
| Regenerar clave de recuperación | Sin ruta identificada; pendiente diseño sin activar V3 |
| Eliminar completamente el archivo local | Sin ruta identificada; pendiente diseño destructivo con salvaguardas |

Siete categorías con integración en código, seis anteriores y una nueva; no equivale a siete categorías íntegramente certificadas. Limpieza de residuos y preparación PDF son controles adicionales, no sustitutos de las diez. No convertir la reimpresión vigente en sensible. Paso 1: pruebas iniciales aprobadas, ampliación pendiente CI y revisión de edición en bloqueo. Paso 2: inventario aprobado recuperado; validar seis ordinarias y diseñar las tres sensibles sin ruta; no activar migración principal. Pasos 3–7 mantienen hoja de ruta. Sin correlativos, fusión o publicación.

## Intervención siguiente: cambio de contraseña maestra
CI156 y CI157 exitosas; logs CI157 (47003194465): 68+144+80=292 pruebas aprobadas, Playwright 54.8s. Cambio de seguridad y sincronización (1.5s), diagnóstico en handler (509ms) aprobados. 073: configuración persistente y sincronizada verificada en Chromium; 058: filtrado por catálogo y handler verificados, auditoría de navegador/dependencias pendiente. 066–068: autorización de cambio de seguridad acreditada en casos probados; 080: sincronización de preferencia verificada. No se acredita CAS atómico de localStorage.
9e22e8c incorpora cambio de contraseña maestra en panel de seguridad: Web Locks, autenticación de uso único vinculada a archivo/revisión fotográfica, nueva contraseña 12–128 caracteres y distinta, respaldo preventivo externo con contraseña independiente y confirmación, nueva sal/clave/conjunto de fotos, verificación del recifrado, commit IndexedDB en una transacción con guardas de sesión, archivo y revisión fotográfica, eliminación lógica de fotos/miniaturas activas anteriores, bloqueo coordinado tras commit. Rechaza copias locales anteriores y residuos fotográficos hasta limpieza previa. Mantiene formato v2; no modifica configuración institucional. 7373871 añade pruebas de cancelación, cambio efectivo, rechazo de clave antigua, conservación de registros/fotos, bloqueo entre pestañas y fallo inyectado antes de commit. 294 pruebas previstas; ninguna nueva acreditada hasta CI. Evidencias 051–057, 064, 066–069, 078–080 ampliadas parcialmente; operación 7 integrada, no certificada. Ocho de diez categorías sensibles con integración en código; quedan regeneración de clave de recuperación y eliminación completa del archivo. Requiere pruebas de cuota/aborto transaccional, historiales completos, revocación durante commit, rendimiento en archivos grandes y dispositivo real. El respaldo externo y otras copias históricas no se recifran ni se revocan; no se garantiza borrado físico ni reversión tras commit. La preparación retiene datos en memoria temporal; validar límites de capacidad antes de uso real. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: recuperación criptográfica experimental
CI159 y CI160 exitosas; logs CI160 (47012160319): 68+144+82=294 aprobadas, Playwright 48.9s. Cambio de contraseña conserva registros/fotos, rechazo de clave anterior y bloqueo de pestañas (1.6s); fallo de recifrado previo a commit conserva archivo/fotos (348ms). 066–069: operación 7 con evidencia de esos casos; falta cuota, aborto durante transacción, archivo grande y offline específico. No confundir fallo previo a transacción con aborto transaccional probado.
El diseño criptográfico V3 ya prevé raíz independiente y envoltura de recuperación. V2 deriva directamente la clave del archivo de la contraseña, por lo que no se añade una falsa recuperación ni se altera el formato activo. 389bc65 incorpora únicamente en auditoria/m2/prototipo-browser.js generación/regeneración experimental de secreto aleatorio de 256 bits, HKDF con dominio recovery-kek, envoltura AES-GCM con AAD propio ligado al archivo, verificación de la envoltura y limpieza de buffers mutables. Requiere la contraseña vigente; no persistir secreto plano; la nueva envoltura no cambia bloques ni envoltura de contraseña. b4c9c6d añade dos pruebas Chromium de recuperación/regeneración, rechazo de secreto anterior en candidato nuevo, contraseña incorrecta, alteración y sustitución entre archivos, aislamiento de V2. 296 pruebas previstas, pendientes CI. 059 y 066–069: avance experimental, no integración de la novena operación en aplicación activa. Ocho de diez integradas; dos pendientes. El secreto anterior sigue sirviendo para copias antiguas; incluso con nueva envoltura, una raíz previamente comprometida requiere recifrado/rotación de raíz. Falta integración transaccional, reautenticación de uso único de sesión real, entrega/confirmación de custodia, persistencia cifrada, recuperación y revocación en flujo de usuario, pruebas offline y migración V3 expresamente autorizada. No se activa V3 ni se modifica index.html. Siguiente: comprobar CI y diseñar borrado local seguro, con pruebas exclusivamente ficticias y sin borrar datos reales. Sin correlativos, fusión o publicación.

## Intervención siguiente: eliminación local protegida
CI162 y CI163 exitosas; logs CI163 (47015050589): 68+144+84=296 aprobadas, Playwright 43.9s. Regeneración experimental (469ms) y rechazo de alteraciones (390ms) aprobados. Evidencia 059 y 066–069: alcance V3 experimental verificado, sin integración de recuperación en archivo activo. d78dbf4 incorpora eliminación local en panel de seguridad: exclusión Web Locks, reautenticación de uso único, respaldo preventivo verificado, confirmaciones y frase exacta ELIMINAR ARCHIVO. Rechaza copias legadas pendientes de limpieza. Transacción comprueba archivo/revisión/sesión, elimina contenido del almacén encrypted, deja marcador de limpieza recuperable de configuración y preferencias; storageGet elimina exclusivamente claves conocidas de ParroDoc y marcador. Conserva caché de aplicación, datos ajenos y respaldos externos. Señal de bloqueo entre pestañas, reinicio de estado en pestaña iniciadora. Otras pestañas pueden requerir recarga para actualizar formulario de creación. 822026d añade pruebas ficticias de cancelación, respaldo descifrable, eliminación, conservación de dato ajeno, bloqueo remoto y rechazo dentro de transacción ante revisión obsoleta. 298 pruebas previstas, pendientes CI. Evidencias 051,052,064,066–069,076–080 ampliadas parcialmente. Nueve de diez categorías sensibles integradas en código, una experimental (recuperación). No garantiza borrado físico ni de copias externas, ni atomicidad conjunta IndexedDB/localStorage; marcador permite reintentar limpieza tras fallo. Pendiente probar interrupción después de commit, cuota, concurrencia real, reapertura de pestañas obsoletas, y auditar alcance de residuos. Ningún dato real eliminado durante esta intervención. Siguiente: validar CI y ejecutar matriz de seis operaciones ordinarias; después formularios sin guardar y auditoría integral. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: matriz de seis operaciones ordinarias (065)
CI165 y CI166 exitosas; logs CI166 (47015755832): 68+144+86=298 aprobadas, Playwright 44.1s. Eliminación local y respaldo externo (1.0s), rechazo transaccional de revisión obsoleta (232ms) aprobados. 066–069: operación 10 verificada en esos escenarios, sin acreditar limpieza interrumpida, cuota o todos los casos offline. 051,052,064,076–080: evidencia parcial de limpieza y bloqueo coordinado. c9966c0 añade dos pruebas de recorrido integral por interfaz con datos ficticios, online y offline tras preparar service worker; ec9af39 limpia formulario antes de recuperar para distinguir consulta de registro ya seleccionado. Sin cambios funcionales en index.html.

| Operación 065 | Evidencia nueva prevista en cada recorrido |
|---|---|
| Crear registros | Archivo sacramental real y lectura persistida |
| Consultar registros | Recuperar partida desde archivo y verificar nombre |
| Consultar fotografías | Adjuntar fixture, recuperar, abrir y cerrar visor |
| Realizar búsquedas | Coincidencia y ausencia en archivo; búsqueda global |
| Expedir documentos | Vista previa, confirmación y expedición persistida |
| Reimprimir documentos vigentes | Solicitud registrada y llamada a impresión simulada |

La preparación institucional (sensible) se autentica antes de la matriz; durante las seis ordinarias cualquier prompt se registra y cancela, se exige cero. Se comprueba estado persistido de registro, expedición y reimpresión. Impresión física no acreditada; no cubre todas variantes administrativas/modelos ni cada plataforma. 300 pruebas previstas; 065 pendiente de CI, 069 ampliación offline pendiente de CI. Nueve operaciones sensibles integradas, recuperación V3 experimental pendiente integración autorizada. Siguiente bloque: política integral de formularios sin guardar (078), incluyendo bloqueo manual/automático/remoto y descarte seguro, sin persistencia en claro. Restantes requisitos mantienen alcance anterior. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: formularios sin guardar (078)
CI168 y CI169 exitosas; logs CI169 (47016278932): 68+144+88=300 aprobadas, Playwright 42.7s. Matriz de seis ordinarias online/offline aprobada (1.4s cada una), cero prompts en recorridos, persistencia y llamada de impresión simulada. 065 verificado en recorrido sacramental; variantes administrativas y plataformas reales pendientes. 069 amplía evidencia offline de operaciones ordinarias; sensibles restantes pendientes. bd63ff9 restablece controlador final de bloqueo manual coordinado, confirmación cancelable si borrador y no busy; automático/remoto no esperan confirmación. Purga campos documentales, motivos, diálogos, archivos temporales, fotos/mesa, datos institucionales editados y baseline en bloqueo incluso pendiente; aviso genérico de descarte, sin persistir borrador; recarga configuración guardada al desbloquear. Protege callbacks de logo mediante generación de sesión. 81b0030 añade pruebas manual cancelable y propagado, automático y busy con archivo intacto y sin borrador en localStorage. 302 pruebas previstas, pendientes CI. Evidencias 053–056, 071–072, 075–080 ampliadas parcialmente; 078 implementado, pendiente regresión. No se garantiza borrado físico ni cancelación de transacción ya confirmada; aviso de descarte no distingue eventual commit concurrente, no hay recuperación de borradores descartados. Falta probar suspensión real, diálogos y variantes administrativas, error de persistencia y otras rutas asíncronas. Siguiente: validar CI, corregir regresiones y cerrar inventario criptográfico/persistencia 051–059, con revisión de operaciones sensibles y guardas. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: inventario criptográfico 051–059
CI171 y CI172 exitosas; logs CI172 (47018570969): 68+144+90=302 aprobadas, Playwright 47.8s. Descarte manual/remoto (571ms) y automático/busy (405ms) aprobados. 078 verificado en escenarios probados, 071/075–080 amplían alcance, suspensión física y otras variantes pendientes. 9249bc1 libera referencias locales de clave, contraseña y snapshot en respaldos JSON/PDOC; limpia buffer de estimación de almacenamiento. 34f937c añade inspección real de localStorage, sessionStorage, cursor IndexedDB, caché estática, respaldos cifrados, rechazo exportKey y limpieza al bloquear; prueba de buffer de estimación. 304 pruebas previstas, pendientes CI.

| Nº | Inventario y evidencia individual |
|---|---|
| 051 | Inspección de escrituras: configId (institución en claro), m2IdlePreference (2/5/10), parrodoc.lastBackup (fecha), m2LockSignal (UUID), vaultId y archiveKey legado leídos/eliminados; no persistencia directa de claves observada. Prueba dinámica nueva pendiente. |
| 052 | IndexedDB ParroDocPhotos v1, almacén encrypted: @vault-v2 (sobre cifrado), claves set\|id y thumb:set\|id (IV/ciphertext), @photo-revision (UUID), @restore-config (raw cifrado y configuración clara, o marcador de borrado). No escritura CryptoKey observada. Cursor dinámico pendiente CI; falta prueba de marcador y miniatura. |
| 053 | Buffers contraseña/descifrado/cifrado CI145/148/151; nuevas liberaciones de referencias y estimación pendientes CI. No borrado físico. |
| 054 | vaultKey nula y estado principal limpiado al bloqueo normal; busy revoca de inmediato pero referencias internas pueden permanecer hasta completar operación. CI172 y nueva prueba. |
| 055 | Guardas sesión/identidad, generaciones, revisiones y epochs; CI148/151/172; falta cobertura de todas rutas, restauración y limpieza pendientes. |
| 056 | Sesión cerrada y autorizaciones antiguas rechazadas en casos anteriores; falta auditoría universal. |
| 057 | derive usa importKey false y deriveKey false; prueba exportKey real pendiente CI. |
| 058 | Catálogo de errores y handler CI157; index.html sin console.* ni stack directo observado; falta revisar dependencias y consola real. |
| 059 | V2 usa misma clave para registros y fotos, AAD diferente no implica claves distintas. Respaldos con sal/contraseña propias. V3 HKDF y recuperación aislados CI163; migración no autorizada, pendiente. |

sw.js: cache parrodoc-rc1-m2-v2, únicamente ./, index.html, manifest.webmanifest, icon.svg; navegación network-first y fallback estático, no escritura dinámica de datos. Configuración institucional (contacto y logo incluidos) y marcador de restauración no cifrados: limitación explícita del formato actual. Legado archiveKey puede contener partidas en claro hasta migración/limpieza; vaultId copia cifrada, no se acredita ausencia universal de datos históricos. No se cambia formato activo ni se borra legado por esta auditoría. Próximo: validar CI, ampliar pruebas de marcador/miniaturas y endurecer guardas de restauración/limpieza antes de pruebas integrales 063–080. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: guardas transaccionales y persistencia complementaria
CI175 exitosa; logs directos (47019092540): 68+144+92=304 pruebas aprobadas, Playwright 54.6s. Inventario real (449ms) y limpieza de estimación (90ms) aprobados. 051,052,057: acreditada ausencia de CryptoKey persistida y rechazo exportKey en escenario ficticio; no acredita ausencia universal de datos legados ni confidencialidad de configuración institucional. 053: buffer de estimación verificado. 054: estado principal limpio tras bloqueo probado. 08b54e6 incorpora identidad del respaldo verificado, snapshot, comprobación antes de descarga preventiva, guarda de sesión/archivo/identidad dentro de storagePut de restauración; limpieza de residuos comprueba snapshot, revisión fotográfica, marcador, sesión y configuración dentro de transacción, y no elimina copia local posterior al bloqueo. f2e331b añade prueba de restauración revocada antes de commit y de miniatura cifrada/marcador sin CryptoKey. 306 previstas, pendientes CI177. 052,055,056,064,066,068,079 amplían alcance pendiente CI. Falta prueba específica de concurrencia y bloqueo de limpieza, interrupción tras commit y restauración offline; los residuos preparados antes de fallo pueden permanecer cifrados; ninguna garantía de reversión tras commit, borrado físico o atomicidad conjunta IDB/localStorage. Marcador aún puede contener configuración en claro. 059 conserva V3 aislado. Próximo: validar CI, pruebas específicas de limpieza, concurrencia y operaciones sensibles offline, luego matriz final con pendientes de dispositivo real. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: concurrencia y autenticación sensible offline
CI177 y CI178 exitosas; logs CI178 (47019383953): 68+144+94=306 aprobadas, Playwright 53.8s. Restauración revocada antes de commit (597ms), miniatura cifrada y marcador sin CryptoKey (253ms) aprobadas. 052 amplía evidencia del inventario; 055,056,064,066,068,079 amplían evidencia de guarda transaccional de restauración. Marcador sigue conteniendo configuración clara, no se activa V3.
5420a3a añade tres pruebas: limpieza revocada al entrar en transacción, limpieza con cambio fotográfico concurrente real desde segunda pestaña, operaciones sensibles offline (configuración cancelada/incorrecta/correcta y respaldo JSON verificado). 854acc0 exige comparar archivo canónico y generación antes y después de autenticar en storageAuth; no se confunde con guarda atómica al efectuar cada operación. 2642ee8 añade prueba de cambio canónico entre autenticación y autorización, y rechazo de sesión ya obsoleta. 310 previstas, pendientes CI. Evidencias 063,064,066–069,079,080 ampliadas parcialmente; ninguna nueva acreditada todavía. Falta revisar cancelación/revocación durante todas las operaciones sensibles, borrado interrumpido tras commit, límites de capacidad y dispositivos reales. V3 recuperación sigue experimental. Siguiente intervención: validar CI, probar recuperación de borrado interrumpido y consolidar matriz 051–080 con bloqueantes explícitos y protocolo de prueba real. Sin correlativos, migración principal, fusión ni publicación.

## Intervención siguiente: recuperación de eliminación interrumpida
CI181 y CI182 exitosas; logs CI182 (47022730693): 68+144+98=310 pruebas aprobadas, Playwright 52.5s. Limpieza revocada (692ms), concurrencia fotográfica (693ms), sensibles offline (749ms), cambio canónico durante autenticación (559ms) aprobados. 063,064,066–069,079,080 amplían evidencia en casos probados. 3fc64ce impide recreación accidental desde formulario obsoleto tras borrado, actualiza modo de acceso al detectar archivo inexistente, sincroniza preferencia tras recuperación inicial y deshabilita acceso local si la limpieza posterior al commit falla hasta recarga. ef698ba y 00a5c8c añaden pruebas de interrupción tras commit y recuperación de marcador tras fallo de limpieza con segunda pestaña, y ajustan esquema de fixture. 312 pruebas previstas; pendientes CI. 051,052,064,066,076,079,080: ampliación pendiente. No se promete reversión del borrado confirmado, atomicidad IDB/localStorage ni borrado físico. Todas pruebas usan fixtures; ningún archivo real eliminado.

### Bloqueantes y ruta restante para cierre
- Validar regresión actual y corregir fallos; no acreditar 312 hasta logs.
- Consolidar matriz final 051–080 con evidencia por requisito: alcance comprobado, parcial, dependencias. Revisar especialmente 055,056,058,063,064,066–069,074–080.
- Resolver o declarar explícitamente los límites del formato activo: 059 separación evaluada pero V3 desactivada; 066 novena operación experimental, no integrada; configuración institucional y marcador en claro; residuos históricos legados; sin garantías de borrado físico. No activar migración sin autorización.
- Preparar protocolo y ejecutar pruebas reales en computadora/Android instalado, offline, suspensión/retorno, concurrencia, respaldo/restauración y capacidad. Registrar dispositivo, navegador, fecha, resultado y evidencia; no usar datos parroquiales reales para escenarios destructivos.
- Regresión final y decisión de cierre condicionado o aplazamiento de requisitos no cumplidos, con aprobación expresa antes de avanzar. Sin correlativos, migración principal, fusión ni publicación.

## Consolidación de matriz 051–080
CI185 y CI186 exitosas; CI186 (47024527514) 68+144+100=312 aprobadas, Playwright 55.5s; eliminación interrumpida (613ms) y fallo de limpieza/reintento (874ms) aprobados. 8e7bef7 crea [matriz consolidada](matriz-consolidada-051-080.md) con los treinta requisitos literales, evidencia individual y pendientes. Balance: 13 verificados en alcance probado/documental, 16 parciales, 1 bloqueante (066; 9/10 sensibles integradas, recuperación V3 experimental). 059 evaluación realizada, integración no certificada. No se cambió código funcional ni se añadieron pruebas. Próxima intervención: protocolo de pruebas físicas aisladas, computadora y Android; ejecutar solo con evidencia real y fixtures. Mantener fase abierta hasta resolver parciales y decisión explícita sobre 066. Sin correlativos, activar migración principal, fusionar ni publicar.

## Preparación de pruebas físicas
CI187 y CI188 exitosas; logs CI188 (47025055344): 68+144+100=312 aprobadas, Playwright 1.0m. 6d54bfc prepara protocolo F01–F19 en computadora/Android, base congelada 9ba0935, copia aislada loopback puerto 18765; Android opción ADB reverse por USB, instalación y caché por comprobar. f39aa96 incorpora plantilla de resultados por dispositivo y capacidad 10/50/100 registros. No se han ejecutado pruebas físicas ni se dispone de acceso a los dispositivos; 18 casos pendientes por dispositivo cuando apliquen, F19 bloqueado por V3 no activa. Matriz mantiene 13 V,16 P,1 B. No se cambió código funcional, no se publicaron recursos. Siguiente: ejecutar protocolo con datos ficticios en dispositivos del titular, registrar evidencia y corregir incidencias; mientras no haya evidencia no cerrar fase. Sin correlativos, migración principal, fusión ni publicación.

## Preparación de instalación local asistida
CI190 y CI191 exitosas; logs CI191 (47029163637): 68+144+100=312 aprobadas, Playwright 54.8s. d5d140a añade preparar-pruebas.ps1, validación de cuatro blobs Git de base 9ba0935, copia aislada y perfil nuevo, servidor loopback sin publicación. c69d6e8 y c993f18 añaden workflow Windows independiente de preparación y rechazo de archivo modificado (git archive conserva bytes). aad6fd6 actualiza protocolo con pasos de arranque, precondiciones y ADB reverse. Resultados del nuevo workflow pendientes; no se acredita arranque interactivo, Android ni dispositivo real. No se cambió index.html ni los cuatro recursos congelados. Matriz conserva 13 V,16 P,1 B. Siguiente: verificar workflow de lanzador y ejecutar pruebas físicas con participación del titular, o continuar cobertura automatizada de parciales mientras no haya acceso físico. Sin correlativos, activación de migración principal, fusión ni publicación.

### Incidencia de validación del lanzador
Workflow Windows ejecución 2 (47033005994) falló en comprobación de blob index.html. No se desactivó la validación ni se cambió el hash esperado. 6152eec escribe byte NUL explícito y longitud decimal invariante al calcular el blob, y presenta hashes esperado/observado. d6e757c contrasta árbol Git y archivo extraído mediante git hash-object --no-filters. Causa exacta todavía no confirmada; nueva ejecución pendiente. No se recomienda ejecutar el lanzador hasta validar la corrección; procedimiento manual aislado sigue disponible. Ninguna prueba física acreditada.

## Validación de lanzador y concurrencia
CI198/199 exitosas; logs CI199 (47033194787): 68+144+100=312 aprobadas, Playwright 55.1s. Windows ejecución 4 (47033170409) confirmó discrepancia árbol/archive; d6c7980 extrae objetos binarios con git cat-file, evita transformación sin cambiar hash esperado. Windows ejecución 5 (47045974868) exitosa: coincidencia de cuatro hashes, carpeta aislada, perfil vacío y rechazo de archivo alterado; preparación automatizada únicamente. bbcfc95 actualiza protocolo y alternativa de extracción exacta. 8c65b55 añade tres pruebas: creación concurrente con credenciales diferentes, ausencia de Web Locks con rechazo de cinco operaciones críticas, retraso progresivo de autenticación adicional y conservación del archivo. 315 previstas, pendientes CI201. Evidencias 062–064 y 066–068 ampliadas si CI aprueba; matriz mantiene 13 V/16 P/1 B hasta revisar resultados. Sin cambios funcionales ni de recursos congelados. No se ha ejecutado instalación física. Siguiente: verificar CI201, cubrir revocación de creación/desbloqueo y diagnóstico de consola, preservar base congelada o actualizarla con hashes y CI si se modifica el código; iniciar pruebas físicas cuando el titular pueda. Sin correlativos, migración principal, fusión ni publicación.

## Revocación durante creación y apertura, diagnósticos
CI201 (47046041624) exitosa, logs 68+144+103=315 aprobadas; creación concurrente (553ms), sin Web Locks (268ms), retraso reauth (775ms). 062–064,066–068 amplían alcance comprobado. beafff3 añade comprobación de generación y pendingLock al crear/desbloquear, guarda transaccional de creación y copia legada existente, comprobación antes de eliminar legado, y evita contar una revocación como contraseña incorrecta. No activa V3 ni altera el formato. 01749de añade pruebas de creación revocada dentro de transacción, desbloqueo revocado desde otra pestaña y ausencia de secreto/diagnóstico inyectado en interfaz y consola. 318 previstas, no acreditadas aún. 054–056,058,064,079–080 amplían cobertura pendiente CI. Una transacción ya confirmada no puede revertirse. Importante: el cambio de index.html significa que la base congelada 9ba0935 y los hashes del lanzador siguen siendo válidos para esa versión anterior, no para el nuevo candidato. No se actualizará la base de pruebas físicas hasta validar la nueva regresión; no mezclar evidencias entre versiones. Sin correlativos, migración principal, fusión ni publicación. Matriz 13 V/16 P/1 B se mantiene hasta evaluación de evidencia completa. Siguiente: validar CI, actualizar base congelada y lanzar validación Windows de hashes nuevos antes de pruebas físicas; revisar operaciones sensibles restantes.

## Actualización de candidato congelado tras CI206
CI205 y CI206 exitosas; logs CI206 (47046427594): 68+144+106=318 aprobadas, Playwright 1.3m. Creación revocada dentro de transacción (221ms), apertura revocada desde segunda pestaña (652ms), diagnóstico sin secreto en interfaz/consola (1.3s) aprobados. Se fija base a690a64fde31d2359258d265a814c4cb6f8eb778; index.html blob a43c71973270e1cc6e8bab33604e77b361002fde, restantes tres blobs sin cambios. 7e7bd51 actualiza lanzador; 53c5925 protocolo; f6037a3 plantilla física; 88c23ab matriz individual con CI201/206. Sin cambios de código funcional en esta intervención. Repetir validación Windows de nuevos hashes antes de usar lanzador; ningún resultado físico obtenido ni trasladado. Matriz conserva 13 V,16 P,1 B; 066 requiere decisión sobre integración/aplazamiento V3. Próximo: validar Windows y continuar cobertura sensible (corrección/anulación/exportación offline, consumo/invalidación), sin mezclar versiones de prueba. Sin correlativos, migración principal, fusión ni publicación.

### Confirmación de preparación Windows del candidato a690a64
Ejecución 6 del workflow de lanzador ([47046937795](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47046937795)) exitosa. Logs: cuatro blobs coinciden con el árbol Git, perfil aislado vacío, preparación correcta y rechazo de archivo alterado. No acredita arranque interactivo, instalación PWA ni dispositivos físicos. Usar ZIP de la rama actual con lanzador actualizado y verificar hashes; el ZIP del commit base contiene los recursos correctos pero el lanzador anterior. No mezclar versiones. Las pruebas físicas siguen pendientes.

## Autorizaciones sensibles y exportación documental offline (066–069)
CI210/213 exitosas; logs CI213 (47047081605): 68+144+106=318 aprobadas, Playwright 1.1m. b01f116 refuerza daFresh y serializa preparación/impresión de informes mediante busy; exige reauth para índice e informe PDF documental además de CSV, liga la autorización a formato, filas y filtros y comprueba sesión/archivo/selección; conserva impresión del documento ordinario sin reauth. Corrección verifica archivo canónico antes de conceder autorización y limpia referencia password en finally; anulación liga autorización a id/motivo/justificación/responsable y comprueba que datos confirmados no hayan cambiado. a470fae añade dos pruebas offline: corrección/anulación canceladas, erróneas y correctas con historial persistido, y exportación CSV/PDF con cancelación, error, credencial correcta y bloqueo tras concesión. 320 previstas; pendientes CI. 055,056,066–069,076–079 amplían alcance si aprueba. Requisito 066 sigue bloqueante: recuperación V3 experimental no integrada. Nueva modificación index.html: candidato físico a690a64 y lanzador permanecen válidos para versión anterior, NO para b01f116; actualizar base/hash solo tras regresión aprobada. No se ejecutó instalación física. Sin correlativos, activar migración principal, fusionar ni publicar.

## Corrección de informe y cobertura sensible offline restante
CI215/216 fallidas; logs CI215 (47113313464): 68+144+107=319 casos aprobados, 1 Playwright fallido. Corrección y anulación offline (1.9s) aprobada; exportación documental offline falló al abrir informe de actividad después de imprimir índice (línea 571). Se detectó defecto daTable: row.values en un Array devuelve método Array.prototype.values, no datos iterables. ae57f09 distingue Array.isArray(row) de objetos {values,e}. 8b2e255 espera finalización de busy, comprueba título y tabla de informe, y añade dos pruebas: respaldo/restauración offline con cancelación, credencial incorrecta y correcta; recifrado y eliminación offline con rechazo de credencial incorrecta y respaldo externo verificable. 322 pruebas previstas (68+144+110); no acreditadas todavía. 066–069 amplían alcance, corrección/anulación offline ya acreditadas en CI215 aunque regresión no aprobada. La matriz no cambia de clasificación (13 V,16 P,1 B). La base física a690a64 sigue válida solo para versión anterior; actualizar después de nueva regresión. V3 recuperación experimental sigue bloqueante. No se ejecutaron pruebas físicas ni se usaron datos reales. Sin correlativos, migración principal, fusión ni publicación.

## Corrección de secuencia de restauración offline
CI217 exitosa tras corregir daTable. CI218 y CI219 fallidas: 68+144+109=321 aprobadas de 322; CI219 confirma exportación CSV/PDF offline (881ms) y cambio de contraseña/eliminación offline (1.3s). Único fallo: prueba de restauración offline espera descarga preventiva hasta timeout de 30s en línea 591. Inspección detecta wrapper oldBackupRestore sin devolver promesa, por lo que test podía iniciar intento siguiente mientras anterior seguía activo (busy/Web Locks); causa probable, no acreditada hasta nuevo CI. 6b69705 devuelve promesa sin relajar seguridad; 273ffb1 espera busy=false y comprueba rechazo explícito, botón habilitado, descarga preventiva y contenido restaurado. 322 previstas; no se declara regresión aprobada. Matriz mantiene 13 V/16 P/1 B. Candidato físico anterior a690a64 no actualizado. Sin correlativos, migración principal, fusión ni publicación.

## Consolidación tras CI222 y candidato físico
CI221/222 exitosas: 68+144+110=322/322; restauración offline 1.2s, exportación documental offline 911ms, corrección/anulación 1.7s, recifrado/eliminación 1.3s según CI222 (47115096371). dfa63b0 fija candidato 9b675c000afffaad2a5ed64513ec62f6ae98d377 e index.html blob 84263508b8ffae172946c15a5e8e6a72a3b02bc4; otros tres recursos sin cambios. 1956955 y 284e3f8 actualizan protocolo/registro. 25fe912 incorpora matriz 051–080 y anexo diez sensibles: 9 integradas, 8 con al menos un recorrido sensible offline; falta configuración institucional offline y variantes PDOC/exportación administrativa. 13 V/16 P/1 B se mantienen. Windows 7 (47117773118) exitoso, cuatro hashes coincidentes, preparación aislada y rechazo de modificación; sin instalación física. CI223 en ejecución al consultar. Ningún cambio funcional en esta intervención. Pendientes: completar cobertura institucional y variantes offline, pruebas físicas F01–F18, decisión explícita sobre 066 recuperación V3, revisión final de parciales y regresión. Sin correlativos, migración principal, fusión ni publicación.

## Variantes sensibles offline pendientes: institución, PDOC y exportación administrativa
CI223 y CI228 exitosas; logs CI228 (47118003808): 68+144+110=322 aprobadas, Playwright 1.0m. a1506a9 incorpora tres pruebas sin cambiar código funcional: configuración institucional offline (cancelación, contraseña errónea, correcta, persistencia tras recarga offline y archivo cifrado intacto); respaldo por bloques PDOC offline (cancelación/error/correcta, descarga, restauración cancelada y correcta, recuperación exacta de registro/foto ficticios); exportaciones administrativas CSV/PDF offline con dos registros ficticios y filtro, cancelación/error/correcta, contenido seleccionado y exclusión de no seleccionado, limpieza al bloquear. 325 previstas (68+144+113), pendientes nueva CI. Si aprueban, habrá al menos un escenario sensible offline por cada una de las nueve categorías integradas; 067–069 todavía requieren alcance específico de revocación/caducidad y pruebas físicas, 066 sigue bloqueante por V3. No certificar 325 ni actualizar estado de matriz hasta logs. Base física 9b675c0 y hashes siguen vigentes: no se alteró ninguno de los cuatro recursos funcionales. No se ha probado dispositivo real ni impresión física. Siguiente: validar CI, actualizar anexo 066–069, evaluar riesgos residuales de autorizaciones y preparar cierre técnico condicionado, sin correlativos, migración principal, fusión ni publicación.

## Consolidación CI230 y ruta de cierre
CI229/230 exitosas; CI230 (47118513082): 68+144+113=325 aprobadas, Playwright 1.1m. Institución offline (662ms), PDOC offline (1.4s), índices administrativos offline (767ms) aprobados. 8fd5680 actualiza matriz: nueve categorías integradas con al menos un recorrido sensible offline; 066 sigue B, 069 P por V3/dispositivos. 063 pasa a V por cumplimiento literal de retrasos progresivos sin pérdida de registros, pruebas 42 y 83, contadores locales no persistentes y límite 60s; 070 documenta límites offline. Balance 14 V/15 P/1 B. 1fe405e crea plan-cierre-fase-3.md: tres observaciones estáticas pendientes de reproducir (pagehide apunta a lockVault anterior a wrappers finales; institución no tiene busy propio/instantánea config; exportaciones administrativas sin revalidación explícita de filtro), criterios de pruebas adicionales, capacidad y dispositivos, decisión 066. No se modificó código funcional ni se añadió prueba; base congelada 9b675c0 y hashes Windows 7 vigentes. No se certifica instalación física, seguridad absoluta ni cierre de fase. Próximo: atender C01–C03 con pruebas de regresión y preservar restricciones. Sin correlativos, migración principal, fusión ni publicación.

## C01 — bloqueo por pagehide y revocación de operaciones
CI231 y CI233 exitosas; CI233 (47125789179): 68+144+113=325 aprobadas. Revisión confirma que listener pagehide guardaba referencia antigua a lockVault, anterior a wrappers de limpieza. 4be3699 cambia a despacho dinámico mediante () => lockVault(), mantiene bloqueo local (no difusión adicional) y ejecuta cadena vigente. b670d01 añade dos escenarios Playwright: pagehide/pageshow sintéticos persisted=true con purga de borrador, configuración, vistas, foto, token y sesión, archivo intacto y reapertura; pagehide durante cifrado de respaldo pausado, purga inmediata y revocación antes de descarga, archivo intacto. 327 pruebas previstas (68+144+115), pendientes CI; no equivale a prueba real de BFCache, suspensión o dispositivo. 053–056,067–068,076–080 amplían cobertura si aprueban. Matriz mantiene 14 V/15 P/1 B. Cambio funcional index.html: candidato físico 9b675c0/lanzador Windows 7 solo válido para versión anterior; actualizar después de regresión. Pendientes C02 y C03, pruebas físicas y decisión expresa 066. Sin correlativos, migración principal, fusión ni publicación.

## C02 — configuración institucional y concurrencia
CI235/236 exitosas; CI236 47126993595: 327/327 (68+144+115); C01 pruebas 94 (371ms) y 95 (602ms) aprobadas. fc7b320 agrega baseline de configuración al recargar, Web Locks existente y busy durante operación, comparación de archivo/base y selección autorizada antes de escritura, invalidación de respaldo verificado tras guardar, limpieza de baseline al bloquear y diagnóstico acotado. Rechaza configuración obsoleta aunque archivo cifrado no haya cambiado; no promete atomicidad entre IDB y localStorage ante agentes externos. ca4bbc0 agrega cuatro pruebas: dos pestañas con formulario obsoleto y recarga/reintento autorizado, cambio de selección durante autenticación, modificación externa de configuración y bloqueo antes de guardar. 331 previstas (68+144+119), pendientes CI. c2e6b8c acredita C01 individualmente; matriz 14 V/15 P/1 B sin inflar. Base física 9b675c0 anterior a C01/C02; actualizar al terminar correcciones y regresión. Próximo C03: comprobar filtros/selección de exportaciones administrativas y documentales. No se ejecutaron pruebas físicas. Sin correlativos, migración principal, fusión ni publicación.

## C02 — incidencia de regresión y sincronización de pruebas históricas
CI237–240 canceladas tras aproximadamente 15 minutos, no aprobadas. Logs CI238 (47127827412) y CI240 (47127909620): 68 auditoría +144 formularios aprobados; cuatro casos C02 96–99 aprobados individualmente, pero ciclo-ui y varios recuperación-ui excedieron sus tiempos y job cancelado antes del resumen. Inspección: tests históricos ejecutaban click saveInstitution y acto seguido navegación sacramental, sin esperar guardado asíncrono; C02 ahora mantiene busy y bloquea navegación hasta completar. Dos recorridos carecían de contraseña vigente en handler de diálogo. Causa probable, no confirmada hasta nueva regresión. f247353 actualiza helper add de recuperación-ui para exigir mensaje de éxito, busy=false y configuración persistida antes de navegar; añade handler de contraseña en reapertura offline y legado. e3463ab aplica mismas comprobaciones al ciclo sacramental. No se elimina ni relaja ninguna prueba, ni se amplía timeout, ni se altera código funcional. 331 previstas, última regresión completa acreditada 327 (CI236). No avanzar C03 ni congelar nueva versión hasta validar regresión. Matriz 14 V/15 P/1 B. Sin correlativos, migración principal, fusión ni publicación.

## C02 — CI243: dos fallos residuales al repetir guardado institucional
CI243 (47134973410) fallida: 68+144+117=329 aprobadas de 331, 2 fallos. Logs: recuperación-ui, casos «Restaurar contenido diferente y cancelar antes de activar» JSON/PDOC, segundo add (línea 15), #archiveNew no visible tras navegar a sac. Los demás 117 Playwright aprobaron, incluidos C02. Revisión estática: guardado nuevo podía conservar mensaje de éxito de guardado anterior y busy=false mientras esperaba adquisición asíncrona de Web Lock; con misma configuración (ambos casos), las esperas de pruebas podían satisfacerse prematuramente. 569bb2a reserva busy y deshabilita guardado antes de solicitar Web Lock, reemplaza inmediatamente mensaje anterior por estado de guardado, mantiene protecciones de sesión/instantánea y libera busy en finally exterior. 595d6ef añade comprobaciones de navegación aria-current y visibilidad antes de crear siguiente partida, sin eliminar ninguna prueba ni aumentar tiempos. Causa probable a confirmar con CI244 y posteriores. 331 previstas; última regresión completa acreditada CI236 327. No se declara cierre C02 ni se modifica clasificación. Sin correlativos, migración principal, fusión ni publicación.

## C03 — protección de selección y filtros de exportación
CI245 y CI246 exitosas; CI246 (47140673077): 331/331 (68+144+119). Pruebas C02 96–99 aprobadas y recuperación histórica sin fallos; d6a6b4f acredita individualmente C02. d15fada añade autorización administrativa vinculada a filas, filtros, vista y parroquia, con verificación de archivo canónico y sesión después de autenticación; CSV/PDF administrativos rechazan cambios de selección. Exportación documental revalida archivo canónico, filtros, tipo de informe e institución; vista PDF conserva instantánea aprobada y rechaza impresión obsoleta, limpia referencias al cerrar. 30693b1 agrega seis casos: cambio durante autenticación en CSV/PDF administrativo, CSV/índice/informe documental, y cambio tras preparar vista PDF con reautorización y nueva impresión simulada. 337 pruebas previstas (68+144+125), pendientes de CI. No se acredita impresión física, ni se afirma protección frente a manipulación arbitraria de código por usuario con control del navegador. Matriz 14 V/15 P/1 B. Base física 9b675c0 y hashes anteriores obsoletos para C01–C03; renovar tras regresión. Próximo: confirmar C03, revisar revocaciones y concurrencia restantes C04, incluyendo restauración después del commit. No se activó V3, no se añadieron correlativos, no se fusionó main ni se publicó.

## C04 — restauración confirmada, revocación y coordinación entre pestañas
CI248 y CI250 exitosas; CI250 (47142278518): 68+144+125=337/337, seis C03 100–105 aprobadas. ed57172 acredita C03 individualmente. c7a79a1 cambia restauración: tras confirmación de storagePut marca commit, ejecuta m2ManualLock inmediatamente (local y difusión), intenta reconciliar configuración mediante storageGet y distingue éxito de commit con configuración pendiente. Ya no recarga automáticamente la página ni muestra éxito antes de reconciliar; backupRun finaliza bloqueo y exige nueva contraseña. No revierte transacción confirmada; si falla cuota, marcador queda para recuperar al siguiente acceso. d897c42 agrega tres pruebas con dos pestañas: revocación local justo tras commit, fallo inyectado de cuota de configuración y restauración normal; invalida autorización anterior, limpia segunda pestaña, comprueba archivo nuevo y configuración al reabrir, conserva marcador hasta reconciliación cuando procede. 340 pruebas previstas (68+144+128), pendientes CI. No acredita cierre abrupto del proceso exactamente antes de difusión, entrega garantizada de BroadcastChannel, ni dispositivos reales. Matriz conserva 14 V/15 P/1 B. C04 continúa con caducidad por ruta, diagnósticos y concurrencia restantes. Base física 9b675c0 anterior al código vigente; renovar tras regresión. Sin correlativos, activar migración principal, fusionar ni publicar.

## C04 — caducidad por ruta y revalidación tardía de respaldo
CI252 y CI254 exitosas; CI254 (47143910173): 68+144+128=340/340, pruebas 106–108 restauración coordinada aprobadas. 5b6e307 incorpora evidencias individuales. 316131f refuerza JSON/PDOC: captura instantánea de archivo, revisión de fotos y configuración antes de autorización, comprueba nuevamente antes de generar y tras verificar el respaldo inmediatamente antes de descargar. Configuración de seguridad revalida archivo canónico y elección tras autenticación. 0abe2b4 añade ocho pruebas: seis rutas con token caducado inyectado (institución, seguridad, JSON, PDOC, CSV administrativo, índice documental) y dos cambios concurrentes de archivo desde segunda pestaña justo después de verificar respaldo JSON/PDOC, antes de descargar. 348 pruebas previstas (68+144+136), pendientes CI. Caducidad probada mediante inyección, no espera real; no implica caducidad durante una operación ya autorizada y en curso ni atomicidad entre descarga e IDB. Matriz 14 V/15 P/1 B. Base física anterior no válida para código actualizado. Siguiente: validar nueva CI, revisar diagnósticos y completar C04/C05; no activar V3, no correlativos, sin fusión main ni publicación.

## C04 — revisión final de diagnósticos confidenciales
CI256 y CI258 exitosas; CI258 (47146533835): 68+144+136=348/348; pruebas 109–116 aprobadas (seis caducidades inyectadas y dos cambios concurrentes de respaldo). 4d346ca incorpora evidencias individuales. Revisión estática de index.html: no se detectaron llamadas console ni exposición directa de error.message en las rutas revisadas; las excepciones se traducen mediante catálogo m2Diagnostic o mensajes fijos. 007abe5 agrega cinco pruebas: cuatro grupos de rutas sensibles (13 invocaciones: configuración institucional/seguridad, respaldo JSON/PDOC/restauración, CSV/PDF administrativo y tres exportaciones documentales, limpieza/cambio de contraseña/eliminación), inyectando excepción privada en storageAuth y comprobando diagnóstico genérico, ausencia de detalle en interfaz/diálogos/consola/pageerror, ninguna descarga y persistencia intacta; quinta prueba inyecta QuotaExceededError en escritura institucional y OperationError en respaldo, verificando mensajes seguros y estado intacto. 353 previstas (68+144+141), pendientes CI. No se cambió código funcional en esta intervención. Matriz mantiene 14 V/15 P/1 B; cierre automatizado C04 condicionado a aprobación y revisión de alcance residual; 058 conserva limitación de consola física y demás rutas no ensayadas. Próximo: confirmar CI, consolidar C04/C05 y preparar candidato físico con hashes actualizados de C01–C04; resolver 066 mediante decisión explícita. Sin correlativos, migración principal, fusión ni publicación.

## C04 — incidencia CI259/261: diagnóstico de limpieza sustituido por análisis previo
CI259 (47149707155) y CI261 (47149802566) fallidas: 68+144+140=352 de 353; cuatro de cinco nuevas pruebas aprobadas (117–119,121). Prueba 120 maintenance falla en #storageReport: informe de análisis de almacenamiento sustituye el mensaje genérico esperado tras error inyectado. Revisión confirma que storageRefresh usa storageEpoch pero storageClean no invalida análisis anterior al iniciar operación. a7a584b incrementa storageEpoch al comenzar limpieza autorizable y añade guarda pendingLock; mantiene autenticación, diagnóstico y transacciones. 451532e refuerza prueba 120 mediante barrera determinista: pausa análisis inicial, provoca error privado en limpieza, verifica mensaje genérico, libera análisis y verifica que no sobrescriba diagnóstico; limpia estado entre cambio de contraseña y eliminación para exigir comprobaciones independientes. No se eliminan pruebas ni se amplían tiempos. 353 previstas, última regresión completa 348 CI258. Corrección pendiente CI; no se acredita mantenimiento ni cierre C04 hasta nueva evidencia. Base física anterior sigue sin actualizar; sin correlativos, migración principal, fusión ni publicación.

## Consolidación C04/C05 y preparación C06
CI263 y CI264 exitosas; CI264 (47152532738): 68+144+141=353/353, cinco diagnósticos 117–121 aprobados; mantenimiento 403ms. fa65fc1 actualiza matriz y revisa 15 parciales sin cambiar 14 V/15 P/1 B. C04 concluida en alcance automatizado; C05 consolidada para nueve operaciones integradas offline; 069 sigue parcial. Candidato c22bebe5f57dd716e31cfc1e964ee11e71a47faf: index.html 9dcab42825ad59fa7fa519b482cb986fb1cffd48, tres blobs restantes sin cambios. fd8f3a8 actualiza lanzador, da102bc y 2b30069 protocolo/registro. Windows 8 (47154502875) exitoso, cuatro hashes exactos, preparación aislada y rechazo de archivo alterado. CI265 en ejecución al consultar. Ningún cambio funcional ni prueba nueva en esta intervención. C06 físicos F01–F18 pendientes; F19 bloqueado; C07 requiere decisión expresa sobre 066; C08 pendiente. No certificar seguridad absoluta. Sin correlativos, migración principal, fusión ni publicación.

## C06 — primera ronda física y paquete de preparación
CI265/271 exitosas; CI271 (47154691516): 68+144+141=353/353, 141 Playwright en 1.4m. Cuatro blobs vigentes idénticos a candidato c22bebe; no se cambia código funcional. 8880e31 crea guía-inicio-C06 con preparación Windows aislada y casos F01–F04; 3f045a6 amplía workflow de lanzador para ensamblar paquete temporal de CI con seis archivos exactos (cuatro recursos, lanzador y guía), validar preparación de paquete antes de retener artefacto durante 7 días, sin despliegue/release ni datos reales. Paquete pendiente de aprobación del workflow al registrar. Alternativa: ZIP inmutable dfafb4c con lanzador vigente y verificación obligatoria de blobs; si no coincide, extracción exacta git cat-file. F01–F18 siguen pendientes en PC/Android, F19 bloqueado; solicitar evidencia de preparación y pantalla de creación sin credenciales. Ningún dispositivo físico probado, matriz 14 V/15 P/1 B. Sin correlativos, migración principal, fusión main ni publicación de aplicación.


## C06 — continuación F17 y revisión de evidencia F16
CI309 (47358004785) en f9077da: logs directos 68 auditoría, 144 formularios, 141 Playwright, 353/353. C01–C05 siguen concluidas en alcance automatizado. F16 pendiente de ratificación por falta de declaración original accesible; se conserva commit histórico y se corrige registro ad6a42f. Windows 13 PASS funcionales, F01/F07 parciales, F16–F18 pendientes, F19 bloqueado. Generador externo F17 y guía en auditoria/m2 (bdfbff1, 3938280, cd60447); no se acredita ejecución hasta obtener evidencia física. Requisitos asociados 051–055, 079 mantienen clasificación individual y matriz 14 V/15 P/1 B. Siguiente: F17 Windows Chrome 10/50/100, F18, inspección F01, medición F07, consolidación y Android; C07/08 no iniciadas. Candidato intacto, sin correlativos, V3, migración, fusión ni publicación.

## C06 — cierre funcional Windows y alcance definitivo de dispositivos (2026-12-06)
Decisión explícita del titular: uso ordinario en PC y Android solo eventual emergencia, por tanto finalizar campaña funcional Windows y no realizar campaña física Android obligatoria. Registro actualizado en 35fe3c2: F01–F16 y F18 PASS en alcance observado, F17 PASS funcional/documentación parcial, F19 bloqueada por 066. Android fuera de alcance, no ejecutado ni acreditado. F17: cinco informes faltantes, discrepancia documental entre declaraciones y guardas del generador, 23 residuos fotográficos y persistencia no concedida; conservar observaciones y evidencia sin repetir por defecto ni afirmar resolución. Candidato c22bebe congelado. 353/353 en CI319 comprobada previamente; no sumar ensayo independiente F17 al total funcional. Matriz 14 V/15 P/1 B sin cambios hasta revisión individual. C06 concluida funcionalmente con limitaciones; siguiente C07 decisión explícita sobre recuperación V3 (066), seguida por C08 regresión final y dictamen. Sin correlativos, V3, migración principal, fusión ni publicación.

## C07/C08 — cierre condicionado aprobado (2026-12-06)
El titular aprueba expresamente aplazar la integración V3 y resolución de 066 a fase 4 (081–100) y continuar con regresión final y cierre condicionado. C07 concluida por decisión registrada en [dictamen-C07-066.md](dictamen-C07-066.md) (af65588), no por cumplimiento de 066. C08: revisión individual de 30 requisitos (ede1eb7), 20 V/9 P/1 B; se promueven 058,074–077 y 080 con evidencia específica Windows/CI, no por exclusión Android. Regresión [CI335](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47712272517) comprobada en logs: 353/353 (68+144+141), mismo candidato funcional c22bebe y suite intacta; commits posteriores solo documentación. Ficha de dispositivos consolidada b0c1dbd. Dictamen [cierre-fase-3.md](cierre-fase-3.md) (2c341c7) recoge condiciones, límites y traslados. C01–C08 concluidas en alcance definido; fase 3 cerrada de forma condicionada, no integral. Pendientes 053–056,064,067–069,079 y 066 B, F19 bloqueada; F17 documentación parcial, residuos y persistencia pendientes. Android no ejecutado por decisión del titular. Próxima fase 4: cambio y recuperación de contraseña, requisitos 081–100 y resolución de 066/069/F19 en candidato separado; no activación principal de V3 ni migración, no correlativos, fusión o publicación. No se inicia implementación de fase 4 en este cierre.
