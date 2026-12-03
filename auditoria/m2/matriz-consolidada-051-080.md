# Matriz consolidada de seguridad — RC1 M2 fase 3

Base auditada: commit a690a64fde31d2359258d265a814c4cb6f8eb778. [CI206](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47046427594): 68 auditoría + 144 formularios + 106 Playwright = 318 aprobadas. CI201 confirmó creación concurrente, ausencia Web Locks y retraso de reauth; CI206 confirmó creación revocada, apertura revocada y diagnóstico sin secretos. Los números de pruebas 34–86 corresponden al orden de salida de CI206 salvo indicación histórica explícita; verificar por nombre en log. V = verificado en alcance probado/documental; P = parcial; B = bloqueante. No constituye certificación universal ni cierre de fase.

| Nº | Requisito literal | Estado | Evidencia | Alcance y pendiente |
|---|---|---|---|---|
| 051 | Impedir el almacenamiento de claves sin protección en localStorage. | V | 71; inspección de escrituras | No se detectan claves en claro en rutas examinadas; legado puede contener partidas, no implica cifrado de toda configuración. |
| 052 | Impedir la persistencia de claves de descifrado sin protección en IndexedDB. | V | 71,74; cursor IDB y revisión de escrituras | No CryptoKey persistida en archivo, fotos, miniaturas o marcador probado; configuración clara en marcador. |
| 053 | Limitar la exposición de material criptográfico en memoria. | P | 53,55,57,72; 9249bc1 | Buffers mutables limpiados; strings, referencias de tareas y GC no controlables. Revisar rutas restantes. |
| 054 | Eliminar las referencias accesibles a las claves al bloquear la aplicación. | P | 41,52,69,70,71,85 | Estado principal limpio al finalizar; busy mantiene referencias hasta resolución. Probar otras tareas y suspensión. |
| 055 | Invalidar operaciones asíncronas pertenecientes a sesiones anteriores. | P | 45,47,54,56,58,73,75,78,84,85 | Guardas de sesión y transacción; cobertura no universal. |
| 056 | Impedir la reutilización de sesiones cerradas. | P | 41,44,48,78,80,85 | Identidad, generación y archivo canónico; probar reapertura y carreras adicionales. |
| 057 | Utilizar claves CryptoKey no exportables cuando sea técnicamente posible. | V | 35,71 | derive no exportable y rechazo exportKey. |
| 058 | Impedir la aparición de claves y contraseñas en registros de diagnóstico. | P | 60,62,86; inspección index.html | Catálogo seguro y consola Playwright en acceso/seguridad probados; consola física y otras rutas pendientes. |
| 059 | Evaluar la separación de claves según su finalidad criptográfica. | V | V3 pruebas 30–33 y recuperación experimental CI163; diseño criptográfico | Evaluación exigida, realizada; V2 comparte clave, V3 HKDF experimental. Integración no acreditada ni autorizada. |
| 060 | Documentar las limitaciones del borrado seguro de memoria en JavaScript. | V | fase-3.md y diseno-criptografico.md | Documental: no garantía de borrado físico/GC. |
| 061 | Verificar la creación y el desbloqueo del archivo protegido. | V | 34,36,39 | Creación y desbloqueo Unicode, límites, persistencia probados. |
| 062 | Rechazar contraseñas incorrectas sin modificar los datos. | V | 42,49 | Clave errónea rechazada sin modificar archivo en prueba 42. |
| 063 | Incorporar retrasos progresivos ante intentos fallidos, sin eliminar registros. | P | 42,49,61,77,83 | Retardos de acceso y reauth probados; 1/2/4s y reset contador en reauth. Contadores separados, no persistentes; restantes rutas/reinicio no cubiertos. |
| 064 | Impedir autenticaciones simultáneas incompatibles. | P | 47,73,76,78,81,82,84,85; recuperación-ui | busy, Web Locks, CAS; creación simultánea y revocación probadas, cinco operaciones bloqueadas sin Web Locks. Otras carreras y navegadores pendientes. |
| 065 | Permitir las seis operaciones ordinarias aprobadas durante una sesión válida. | V | 67,68 | Seis ordinarias en recorrido sacramental online/offline con cero prompts; modelos administrativos y físico no acreditados. |
| 066 | Exigir autenticación adicional para las diez operaciones sensibles aprobadas. | B | 50,51,61,63–66,77,79,80; ciclo-ui y restauracion | 9/10 integradas; regeneración de recuperación V3 experimental. No cerrar hasta integración autorizada o aplazamiento explícito. |
| 067 | Vincular cada autorización adicional a la operación concreta que la solicita. | P | 44,48,50,61,78 | Autorización de uso único ligada a acción/objeto; auditar todas rutas sensibles y vigencia antes de commit. |
| 068 | Invalidar autorizaciones adicionales al cancelar, bloquear o cambiar de sesión. | P | 44,48,50,54,73,75 | Consumo, caducidad, cancelación y revocación probados; faltan rutas completas. |
| 069 | Verificar la autenticación y las operaciones sensibles sin conexión. | P | 49,68,77 | Offline probado en reauth, seguridad y respaldo; faltan todas sensibles. |
| 070 | Documentar que los límites locales de intentos no impiden ataques offline contra copias del archivo. | V | fase-3.md y diseno-criptografico.md | Documental: límites locales no impiden diccionario offline. |
| 071 | Mantener disponible el bloqueo manual. | V | 43,69 | Bloqueo manual y cancelación de descarte probados. |
| 072 | Establecer el bloqueo predeterminado tras 10 minutos de inactividad. | V | 40,59,70 | 600000 ms por defecto; límite simulado, bloqueo automático. |
| 073 | Permitir configurar el tiempo de inactividad desde el panel de seguridad. | V | 59,61,77 | 2/5/10 minutos, persistencia, sincronización y autenticación probadas. |
| 074 | Establecer el bloqueo después de un minuto al abandonar o minimizar la aplicación. | P | 40 | 60000 ms en segundo plano simulado; minimizar realmente en escritorio/Android. |
| 075 | Comprobar el tiempo transcurrido al regresar desde una suspensión del sistema. | P | 40,70 | Comparación temporal y guardas; suspensión física y retorno pendientes. |
| 076 | Ocultar registros, búsquedas e historiales al bloquear. | P | 41,52,69,70 | Limpieza de listas y formularios en casos probados; auditar todas vistas reales. |
| 077 | Eliminar de la interfaz las vistas previas y fotografías confidenciales. | P | 52,56,58,70,74 | Vistas y fotos purgadas y revocación tardía; pruebas físicas/impresión pendientes. |
| 078 | Gestionar de manera segura los formularios con modificaciones no guardadas. | V | 69,70 | Descarte manual, automático y remoto; sin persistencia de borrador probado. No recuperación de borrador. |
| 079 | Cancelar o invalidar operaciones pendientes de sesiones anteriores. | P | 45,47,54,56,58,73,75,79,80,84,85 | Invalidación de tareas y recuperación de borrado; no reversión de commits confirmados. Cobertura no universal. |
| 080 | Coordinar el bloqueo y la invalidación de sesiones entre pestañas cuando corresponda. | P | 43,46,61,63,65,69,76,78,80,85 | BroadcastChannel, fallback y concurrencia; suspensión/retorno y navegadores reales pendientes. |

## Balance
13 verificados en alcance probado/documental, 16 parciales, 1 bloqueante. Total 30. Los requisitos verificados no excluyen limitaciones generales de plataforma. Requisito 059 es una evaluación, no autorización de migrar; 066 no cumplido integralmente. La configuración institucional/marker en claro, legado, capacidad, pérdida física y suspensión real se documentan como riesgos/pendientes. Ningún dato real utilizado para pruebas destructivas.

## Condiciones para cierre
1. Resolver el bloqueante 066 mediante integración autorizada o decisión expresa de aplazamiento, sin habilitar V3 por iniciativa propia.
2. Completar verificaciones parciales prioritarias 055–056, 058, 063–064, 067–069 y 074–080; no afirmar cobertura universal por CI.
3. Protocolo de pruebas reales: computadora y Android instalado, versión aislada de prueba, perfiles independientes, datos ficticios, evidencias por caso; no publicar ni fusionar. Pruebas de capacidad y respaldo/restauración.
4. Regresión final del commit candidato; presentar matriz revisada y solicitar decisión de cierre. Sin correlativos, activación de migración principal, fusión ni publicación.

Actualización de candidato físico: a690a64 sustituye a 9ba0935. No se trasladan resultados físicos (ninguno obtenido). El estado de 16 parciales y bloqueante 066 permanece hasta cubrir los alcances pendientes; las nuevas evidencias se incorporan individualmente sin inflar la clasificación.
