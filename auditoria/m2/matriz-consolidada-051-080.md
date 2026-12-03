# Matriz consolidada de seguridad — RC1 M2 fase 3

Base funcional congelada y auditada: c22bebe5f57dd716e31cfc1e964ee11e71a47faf. [CI264](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47152532738): 353/353 (68+144+141). Evidencias históricas iniciales: d83956cc79319f9a83aeba75ddf40610ed7e3edb. [CI230](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47118513082): 68 auditoría + 144 formularios + 113 Playwright = 325 aprobadas. CI229 y CI230 exitosas; CI215/216 y CI218/219 históricamente fallidas, corregidas en CI222. Los números de pruebas 34–93 y 99–100 corresponden al orden de salida de CI230 salvo indicación histórica explícita; verificar por nombre en log. V = verificado en alcance probado/documental; P = parcial; B = bloqueante. No constituye certificación universal ni cierre de fase.

| Nº | Requisito literal | Estado | Evidencia | Alcance y pendiente |
|---|---|---|---|---|
| 051 | Impedir el almacenamiento de claves sin protección en localStorage. | V | 71; inspección de escrituras | No se detectan claves en claro en rutas examinadas; legado puede contener partidas, no implica cifrado de toda configuración. |
| 052 | Impedir la persistencia de claves de descifrado sin protección en IndexedDB. | V | 71,74; cursor IDB y revisión de escrituras | No CryptoKey persistida en archivo, fotos, miniaturas o marcador probado; configuración clara en marcador. |
| 053 | Limitar la exposición de material criptográfico en memoria. | P | 53,55,57,72; 9249bc1 | Buffers mutables limpiados; strings, referencias de tareas y GC no controlables. Revisar rutas restantes. |
| 054 | Eliminar las referencias accesibles a las claves al bloquear la aplicación. | P | 41,52,69,70,71,85; CI236 94–95; CI254 106–108 | Estado principal limpio al finalizar; busy mantiene referencias hasta resolución. Probar otras tareas y suspensión. |
| 055 | Invalidar operaciones asíncronas pertenecientes a sesiones anteriores. | P | 45,47,54,56,58,73,75,78,84,85,88; CI236 94–95; CI246 96–99; CI250 100–105; CI254 106–108; CI258 115–116; CI264 120 | Guardas de sesión, transacción y generación de análisis; cobertura no universal. |
| 056 | Impedir la reutilización de sesiones cerradas. | P | 41,44,48,78,80,85,88; CI236 94; CI246 96–99; CI250 100–105; CI254 106–108; CI258 109–116 | Identidad, generación y archivo canónico; probar reapertura y carreras adicionales. |
| 057 | Utilizar claves CryptoKey no exportables cuando sea técnicamente posible. | V | 35,71 | derive no exportable y rechazo exportKey. |
| 058 | Impedir la aparición de claves y contraseñas en registros de diagnóstico. | P | 60,62,86; inspección index.html; CI264 117–121 | Catálogo seguro, diagnóstico inyectado en 13 rutas de autorización, cuota/cifrado, interfaz, diálogos y consola Playwright; mantenimiento conserva mensaje ante análisis tardío. F18 físico pendiente. |
| 059 | Evaluar la separación de claves según su finalidad criptográfica. | V | V3 pruebas 30–33 y recuperación experimental CI163; diseño criptográfico | Evaluación exigida, realizada; V2 comparte clave, V3 HKDF experimental. Integración no acreditada ni autorizada. |
| 060 | Documentar las limitaciones del borrado seguro de memoria en JavaScript. | V | fase-3.md y diseno-criptografico.md | Documental: no garantía de borrado físico/GC. |
| 061 | Verificar la creación y el desbloqueo del archivo protegido. | V | 34,36,39 | Creación y desbloqueo Unicode, límites, persistencia probados. |
| 062 | Rechazar contraseñas incorrectas sin modificar los datos. | V | 42,49,87,89–93 | Clave errónea rechazada sin modificar archivo en acceso, corrección, anulación, restauración, recifrado y eliminación en casos probados. |
| 063 | Incorporar retrasos progresivos ante intentos fallidos, sin eliminar registros. | V | 42,49,61,77,83; CI230 | Cumplimiento literal comprobado: acceso con tres errores y archivo intacto; reauth con 0/0/1/2/4s, rechazo durante espera y reset tras éxito; función limitada a 60s. Contadores locales separados y no persistentes, sin protección absoluta offline (070). No se acredita cada variante UI ni persistencia de contador, que no exige este requisito. |
| 064 | Impedir autenticaciones simultáneas incompatibles. | P | 47,73,76,78,81,82,84,85; recuperación-ui; CI246 96–99; CI258 115–116; CI264 120 | busy, Web Locks, CAS; concurrencia de configuración, respaldo y diagnóstico comprobada. F10/F11/F16 físicos pendientes. |
| 065 | Permitir las seis operaciones ordinarias aprobadas durante una sesión válida. | V | 67,68 | Seis ordinarias en recorrido sacramental online/offline con cero prompts; modelos administrativos y físico no acreditados. |
| 066 | Exigir autenticación adicional para las diez operaciones sensibles aprobadas. | B | 50,51,61,63–66,77,79,80,87–93; ciclo-ui y restauracion; V3 99–100 | 9/10 integradas; cobertura por operación en tabla inferior. Regeneración de recuperación V3 experimental, no integrada. No cerrar hasta integración autorizada o aplazamiento explícito. |
| 067 | Vincular cada autorización adicional a la operación concreta que la solicita. | P | 44,48,50,61,78,87–93; b01f116; CI246 96–99; CI250 100–105; CI258 109–116 | Autorización de uso único ligada a acción/objeto; exportación documental ligada a formato/filas/filtros y anulación a motivo/justificación/responsable. Falta verificar vigencia y cambio de objeto en todas rutas. |
| 068 | Invalidar autorizaciones adicionales al cancelar, bloquear o cambiar de sesión. | P | 44,48,50,54,73,75,87–93; CI236 94–95; CI246 96–99; CI250 100–105; CI254 106–108; CI258 109–114 | Consumo, caducidad, cancelación y revocación probados; exportación documental revocada tras concesión, restauración cancelada y rechazada. Cobertura de cada ruta incompleta. |
| 069 | Verificar la autenticación y las operaciones sensibles sin conexión. | P | 49,68,77,87–93; CI246 96–99 | Offline comprobado en las nueve categorías integradas, incluyendo institución, JSON/PDOC y exportaciones administrativas/documentales. Falta décima operación (recuperación V3) y validación en dispositivos reales. |
| 070 | Documentar que los límites locales de intentos no impiden ataques offline contra copias del archivo. | V | fase-3.md y diseno-criptografico.md | Documental: límites locales no impiden diccionario offline. |
| 071 | Mantener disponible el bloqueo manual. | V | 43,69 | Bloqueo manual y cancelación de descarte probados. |
| 072 | Establecer el bloqueo predeterminado tras 10 minutos de inactividad. | V | 40,59,70 | 600000 ms por defecto; límite simulado, bloqueo automático. |
| 073 | Permitir configurar el tiempo de inactividad desde el panel de seguridad. | V | 59,61,77 | 2/5/10 minutos, persistencia, sincronización y autenticación probadas. |
| 074 | Establecer el bloqueo después de un minuto al abandonar o minimizar la aplicación. | P | 40 | 60000 ms en segundo plano simulado; minimizar realmente en escritorio/Android. |
| 075 | Comprobar el tiempo transcurrido al regresar desde una suspensión del sistema. | P | 40,70 | Comparación temporal y guardas; suspensión física y retorno pendientes. |
| 076 | Ocultar registros, búsquedas e historiales al bloquear. | P | 41,52,69,70,88; CI236 94–95; CI250 100–105; CI254 106–108 | Limpieza de listas y formularios en casos probados; auditar todas vistas reales. |
| 077 | Eliminar de la interfaz las vistas previas y fotografías confidenciales. | P | 52,56,58,70,74,88,93; CI236 94–95; CI250 100–105; CI254 106–108 | Vistas y fotos purgadas y revocación tardía; pruebas físicas/impresión pendientes. |
| 078 | Gestionar de manera segura los formularios con modificaciones no guardadas. | V | 69,70 | Descarte manual, automático y remoto; sin persistencia de borrador probado. No recuperación de borrador. |
| 079 | Cancelar o invalidar operaciones pendientes de sesiones anteriores. | P | 45,47,54,56,58,73,75,79,80,84,85,88,89; CI236 94–95; CI246 96–99; CI250 100–105; CI254 106–108; CI258 109–116; CI264 120 | Invalidación de tareas y recuperación de borrado; análisis obsoleto no sobrescribe diagnóstico. No reversión de commits confirmados. F16 físico pendiente. |
| 080 | Coordinar el bloqueo y la invalidación de sesiones entre pestañas cuando corresponda. | P | 43,46,61,63,65,69,76,78,80,85; CI246 96–99; CI254 106–108; CI258 115–116 | BroadcastChannel, fallback y concurrencia; suspensión/retorno y navegadores reales pendientes. |

## Balance
14 verificados en alcance probado/documental, 15 parciales, 1 bloqueante. Total 30. Los requisitos verificados no excluyen limitaciones generales de plataforma. Requisito 059 es una evaluación, no autorización de migrar; 066 no cumplido integralmente. La configuración institucional/marker en claro, legado, capacidad, pérdida física y suspensión real se documentan como riesgos/pendientes. Ningún dato real utilizado para pruebas destructivas.

## Condiciones para cierre
1. Resolver el bloqueante 066 mediante integración autorizada o decisión expresa de aplazamiento, sin habilitar V3 por iniciativa propia.
2. Completar verificaciones parciales prioritarias 055–056, 058, 064, 067–069 y 074–080; no afirmar cobertura universal por CI.
3. Protocolo de pruebas reales: computadora y Android instalado, versión aislada de prueba, perfiles independientes, datos ficticios, evidencias por caso; no publicar ni fusionar. Pruebas de capacidad y respaldo/restauración.
4. Regresión final del commit candidato; presentar matriz revisada y solicitar decisión de cierre. Sin correlativos, activación de migración principal, fusión ni publicación.

Actualización de candidato físico: 9b675c0 sustituye a a690a64. No se trasladan resultados físicos (ninguno obtenido). El requisito 063 pasa a V por revisión de su alcance literal y evidencia CI230 (42 y 83); permanecen 15 parciales y el bloqueante 066. No se acredita protección frente a ataques offline ni se extiende el alcance a requisitos no probados.

## Anexo: cobertura de las diez operaciones sensibles (066–069)

Resultados CI230; números de pruebas por orden del log. «Offline probado» significa que el escenario Playwright desconecta la red, no certificación en PWA física. Las autorizaciones se consumen antes de ejecutar; una transacción confirmada no se revierte por bloqueo posterior.

| Operación aprobada | Evidencia de autenticación y resultado | Offline | Pendiente específico |
|---|---|---|---|
| 1. Corrección de registro archivado | 87: cancelar/error/correcta; historial y expedición preservados | Probado | Variantes administrativas y revocación durante persistencia |
| 2. Anulación de expedición | 87: cancelar/error/correcta; motivo e historial preservados | Probado | Cambio de motivo durante autenticación y revocación de todas rutas |
| 3. Configuración institucional | 91: cancelar/error/correcta, persistencia tras recarga offline, archivo intacto | Probado | Concurrencia y revocación en todas las rutas |
| 4. Respaldo completo | 77,89,92: JSON y PDOC autorizados y descargados; PDOC cancelación/error | JSON y PDOC probados | Revocación durante cada variante y capacidad |
| 5. Restauración | 73,89,92: JSON y PDOC; PDOC cancelación/correcta, registro y foto restaurados | JSON y PDOC probados | Contraseña errónea específica PDOC, interrupción tras commit |
| 6. Exportación confidencial | 50,51,88,93: CSV/PDF administrativo y documental; selección no vacía y exclusión según filtro administrativo; revocación documental | Ambas probadas | Filtros cambiados durante autenticación; impresión física no acreditada |
| 7. Cambio de contraseña maestra | 63,64,90: conservación, rechazo anterior, backup preventivo | Probado | Cancelación/revocación dentro de transacción; capacidad |
| 8. Configuración de seguridad | 59,61,77: persistencia, error/cancelación/correcta y sincronización | Probado | Suspensión física y concurrencia adicional |
| 9. Regeneración de clave de recuperación | 99–100: recuperación y alteración de envoltura V3; prototipo aislado | No integrada | BLOQUEANTE 066: decisión expresa sobre futura integración V3 o aplazamiento |
| 10. Eliminación del archivo local | 65,66,79,80,90: confirmación, rechazo de credencial, respaldo externo y recuperación | Probado | Dispositivo físico; no se garantiza borrado físico |

Balance de operaciones: 9 integradas y 9 con al menos un escenario sensible offline aprobado; 1 experimental. No sumar estas cifras a los 30 requisitos. Clasificación revisada: 14 V/15 P/1 B.

## C01 acreditada por CI236
[CI236](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47126993595), commit 97777ab: 327/327 (68+144+115). Prueba 94: pagehide/pageshow sintéticos, purga y reapertura; 95: revocación de respaldo activo sin descarga. Evidencias individuales añadidas sin alterar clasificación 14 V/15 P/1 B. No acredita BFCache real ni suspensión física. La base física 9b675c0 corresponde a código anterior; renovar tras C02/C03 y regresión. C02 pendiente de CI.

## C02 acreditada por CI246
[CI246](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47140673077), commit e38ddce: 331/331 (68+144+119). Pruebas 96–99: rechazo de configuración obsoleta, selección modificada, cambio externo y bloqueo. Regresión histórica de restauración resuelta. Se mantienen 14 V/15 P/1 B. C03 añade guardas de exportación y seis pruebas pendientes de CI; no acreditar hasta verificar logs. Base física 9b675c0 corresponde a versión anterior; renovar tras correcciones.

## C03 acreditada por CI250
[CI250](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47142278518), commit d6a07a3: 337/337 (68+144+125). Pruebas 100–104: cambio de selección durante autenticación en cinco exportaciones; 105: rechazo de vista documental obsoleta y nueva autorización. Impresión simulada; no acredita impresora física ni todas las variantes de revocación. Se mantienen 14 V/15 P/1 B. C04 añade bloqueo coordinado tras commit de restauración y recuperación de configuración; tres nuevas pruebas pendientes de CI. Base física 9b675c0 anterior a C01–C04; renovar después de regresión.

## C04: restauración coordinada acreditada por CI254
[CI254](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47143910173), commit d5b9c72: 340/340 (68+144+128). Pruebas 106–108: revocación local después de commit, fallo de cuota de configuración y restauración normal, bloqueo de ambas pestañas y reapertura con archivo nuevo. No acredita cierre abrupto antes de difundir bloqueo ni entrega universal de mensajes. Mantener 14 V/15 P/1 B. Segunda intervención C04 añade revalidación de respaldos y selección de seguridad, y ocho pruebas pendientes de CI; base física anterior no actualizada.

## C04: caducidad y respaldo concurrente acreditados por CI258
[CI258](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47146533835), commit 68c9de4: 348/348 (68+144+136). Pruebas 109–114: expiración inyectada antes de consumo en seis rutas; 115–116: cambio canónico tras verificar respaldo, descarga impedida. Evidencias individuales incorporadas. 058: inspección estática de index.html sin llamadas console ni presentación directa de error.message detectadas en revisión; cinco pruebas adicionales de diagnóstico pendientes de CI, no acreditadas. Mantener 14 V/15 P/1 B. No equivale a caducidad de operación ya iniciada ni a seguridad absoluta. Cierre automatizado C04 condicionado a nueva regresión; físicos y requisito 066 pendientes.

## Consolidación C04/C05 — CI264
[CI264](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47152532738), commit c22bebe: 353/353; pruebas 117–121 aprobadas. C04 concluida en el alcance automatizado definido, no certificación universal. C05 consolidada para las nueve operaciones integradas, con 069 parcial por V3 y validación física. Se revisaron los 15 parciales: 053–056 (referencias, GC y tareas), 058 (F18), 064 (F10/F11/F16), 067–069 (cobertura por ruta y V3), 074–077 (F08/F09), 079–080 (F10/F16). Mantener 14 V/15 P/1 B; no promover por conteo de pruebas. Candidato c22bebe reemplaza 9b675c0, lanzador actualizado fd8f3a8, verificación Windows pendiente. Todos los resultados físicos continúan pendientes. 066 requiere decisión explícita; no activar V3.
