# RC1 M2 — Fase 7 (141–160): protección de documentación administrativa e historial documental

Inicio 2026-12-18 (El Salvador). Titular acepta [dictamen condicionado P6.6](cierre-fase-6.md) con «Cierre y siguiente fase». Corte documental `817ca164ae3c3b82b340bbff53a239d7a57a4bde`, [CI 50318319249](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/50318319249), job 155214180245, logs de success 440/440 (68 auditoría + 144 formularios + 228 Playwright). Se mantiene 49 V/29 P/12 B del tramo 051–140, sin extrapolar a todo M2. Bloqueos: 066,091,096,107,118,119,120,124,125,127,130,139; 069 parcial, F19 bloqueada. Candidatos V2 c22bebe5f57dd716e31cfc1e964ee11e71a47faf, D07 8734630c1a248d9fa9436d34af2022890b82df1b, E05 38979b566b0098af346603c37979ed01e2ece8ba, E06 5822e49b06944eb75a6b5f989a4c815871c36b5d y módulo aislado P6.3 b7bc028b6d1d3655576ebbd13e42f8fafe5337c2/blob bf94bb0045fef53b51b03287ea105f9047db9bd7 permanecen congelados. No integración, corrección de V2, datos reales, limpieza, migración principal, correlativos, activación, fusión ni publicación.

## Plan optimizado

Fuente literal: [matriz-250.md](matriz-250.md) (141–160). Reusar auditoría de almacenamiento E01/E02, pruebas de índices administrativos offline, P6.4 y P6.5, C04 y F18. No repetir campaña manual. Patrón compartido parametrizado con marcadores ficticios por modelo; después ampliar brechas reales y conservar resultados separados de caracterización versus remediación.

| Intervención | Requisitos | Alcance / entregable |
|---|---|---|
| P7.1 | 141–150 | Inventario 20/20 modelos administrativos, alta real simulada UI, confidencialidad individual por marcador, recuperación/visualización, JSON/PDOC, bloqueo completo sin expedición. |
| P7.2 | 148–150,151–152,139 transversal | Identificación/contacto y texto libre, validación semántica actual/histórica y fronteras de recuperación; guardia de consultas durante bloqueo pendiente como brecha transversal, no promover por éxito de caracterización. |
| P7.3 | 151–154 | Correcciones de registros administrativos e instantáneas históricas independientes; verificación por familias sin duplicar todo P7.1 ni P6.4; expediciones exclusivamente de fixture cuando sean necesarias. |
| P7.4 | 155–157 | Historial de solicitudes de reimpresión, anulaciones y responsable declarado; credenciales, conservación, cancelación y rechazo, no atribuir identidad real verificada. |
| P7.5 | 158–160 | Alteración externa de ciphertext, rechazo de cambios ordinarios, límites de autenticidad/inmutabilidad/rollback, propuestas aisladas y prueba de bloqueo/guardia transversal. |
| P7.6 | 141–160 | Dictamen individual y siguiente recomendación, evidencia y brechas. No declarar cumplimiento de producción. |

## P7.1 — Inventario y matriz individual

Fuente directa: `adminTypes`, `adminMeta`, `archiveSave`, `adminRecover`, `generalValid`, `adminRows` y las plantillas activas del V2 congelado. A pesar del encabezado de la interfaz 24 modelos documentales, el inventario administrativo es exactamente 20, cuatro sacramentales aparte. Se comprueba en cada perfil que los veinte identificadores de modelo corresponden al listado activo.

| Grupo | Modelos (expresados por identificador interno) | Cantidad |
|---|---|---:|
| Charlas y permisos | prebaptism; delegation; permission:baptism; permission:confirmation; permission:marriage | 5 |
| Correspondencia | Carta oficial, Carta de recomendación, Carta de solicitud, Carta de invitación, Carta de agradecimiento, Circular parroquial, Oficio administrativo, Redacción libre (prefijo letter:) | 8 |
| Constancias | sponsor, catechesis, premarital, service, membership, funeral, free (prefijo certificate:) | 7 |

Tres ensayos agrupados P7.1 con un perfil descartable por familia. Cada modelo posee marcador único y campos propios válidos de fixture: nombre ficticio, identificación no real tipo Otro, formador, dos testigos, contrayentes, responsables, instituciones y asuntos, fechas/periodos, cuerpo y observaciones; correos reservados example.invalid dentro de textos de correspondencia. Se ensayan todos los campos activos, no se presume que cada plantilla tenga campo propio de contacto. Se evita reutilizar nombres reales o documentos previos. Apertura e institución ficticia ya acreditadas (se siembra configuración ficticia solo en perfil descartable). Alta por UI, comparación por modelo de valores guardados, cifrado del registro y rechazo de clave incorrecta a nivel lector, ausencia de marcadores individuales en inventario serializado, ciphertext de archivo y JSON/PDOC, caché propia inspeccionada. Una pareja de respaldos por familia verifica los modelos de esa familia con relectura exacta e inventario sin cambios, no se aplican ni descargan copias. Reapertura, recuperación por búsqueda, vista previa con campos propios y sin marcadores ajenos; markup como texto inerte, no emitir ni imprimir. Bloqueo completo, ausencia de marcadores de fixture en DOM/controles/consultas/consola/errores de prueba y conservación del origen tras nuevo acceso.

No se repite en P7.1 la carrera pendingLock ya caracterizada en P6.5.2; 139 sigue B. Tampoco se acredita confidencialidad de memoria física, extensiones, índice exportado en claro por decisión explícita, configuraciones institucionales o todo perfil real. Constatar ausencia de marcadores en salida probada no equivale a garantizar todas vías de fuga, y la semántica de lectores de respaldo sigue pendiente P7.2. Las pruebas no cambian las plantillas, no emiten documentación ni recuperan un respaldo en el archivo activo. No se emiten estados definitivos 141–160 antes de P7.6.

Node --check satisfactorio en los ensayos añadidos/suite concatenada; ejecutable Chromium interno no disponible localmente; pendiente CI **443** (68+144+231). Próxima intervención: examinar logs P7.1 y, si son satisfactorios, P7.2. No se necesita acción física del operador.


## P7.1 — Primer resultado y ajuste de la prueba (22/12/2026, El Salvador)

[CI 50320111855](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/50320111855), commit 31943d3666d1d996909160fafc32845b6a27ec3f, job 155220433181: 68 auditoría + 144 formularios + 230 Playwright aprobados, 1 Playwright fallido = **442/443**. Los logs P71_ADMIN_MODEL_EVIDENCE acreditan 8/8 correspondencias y 7/7 constancias (alta/lectura, respaldo exacto, bloqueo completo, sin expedición). El grupo de cinco se interrumpió antes de archivar la licencia matrimonial: `generalValid()` devolvió la cadena no vacía del contrayente porque `permitValid()` termina con un operador lógico cuyo último operando es esa cadena; el ensayo exigía estrictamente el booleano true. Los consumidores de V2 verifican el valor lógico de la expresión. Se ajusta exclusivamente el ensayo a `Boolean(generalValid())`, manteniendo todas las aserciones restantes de cada modelo, la ruta real de alta y la regresión. No se declara aprobada la familia de cinco todavía ni se modifica el código de la aplicación. Pendiente ejecución completa de 443/443. El titular informó que apagó su PC desde la última intervención: la ejecución remota de GitHub concluyó independientemente de ello; no se requieren acciones locales ni pruebas físicas.


## P7.1 — Acreditación de la ejecución completa

[CI 51102933682](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51102933682), commit fb2391d505f104c0d42722699efa1cd2e732cc46, job 157802665602, conclusión success y logs explícitos: **443/443** (68 auditoría + 144 formularios + 231 Playwright). P71_ADMIN_MODEL_EVIDENCE acredita 5/5 charlas y permisos, 8/8 correspondencias y 7/7 constancias; conservación de campos, lectura exacta de JSON/PDOC, bloqueo completo, sin emisión. P7.1 concluida dentro de su alcance experimental; sin alterar la matriz 051–140 ni anticipar dictamen 141–160.

## P7.2 — Validación semántica y frontera de recuperación (22/12/2026, El Salvador)

Se añade exclusivamente `diagnostico-documental-p72.js`, módulo de laboratorio independiente de V2: recibe filas sintéticas ya autenticadas y descifradas por el lector correspondiente; no abre/cifra/restaura archivos, no usa DOM/almacenamiento ni obtiene credenciales. Diagnóstico conservador por modelo de campos requeridos, formatos, opciones, fechas, coherencia y asociaciones de instantáneas históricas; identificadores repetidos se señalan en ambas filas. Devuelve posiciones, modelos reconocidos, códigos y clasificación, sin valores confidenciales; nunca corrige ni descarta registros automáticamente. Límites experimentales de 1000 filas, 100 revisiones/expediciones por fila y 1 MiB en unidades de cadena; estos límites son propuestas de laboratorio, no criterios de exclusión de producción. `eligible-fixture` no significa validez canónica ni conformidad integral: semántica desconocida, árboles completos de historial, firma, reimpresión, anulaciones, origen e identidad requieren otras etapas. Conservar respaldo original conforme a E06, sin aplicación al archivo activo.

- P7.2.1: lector V2 de JSON/PDOC auténticos; compara 24 registros válidos y 14 anomalías administrativas actuales/históricas sintéticas; distingue rechazo estructural de aceptación de inconsistencias semánticas, verifica inventario sin cambios, sin restauración.
- P7.2.2: módulo aislado sobre 24 modelos, 25 filas válidas de fixture y 19 para revisión (incluida asociación errónea); entrada congelada intacta, códigos sin marcadores personales, duplicidad y límites. Comprobación Node local de sintaxis y smoke: 24 filas válidas y 18 variantes anómalas correctamente clasificadas; resto y navegador pendientes de CI.
- P7.2.3: caracterización de la brecha 139 durante corrección administrativa con bloqueo pendiente; consulta e índice retenidos, posible repoblación de resultados ocultos mediante evento sintético, guardias criptográficas y exportación/impresión denegadas, inventario intacto y bloqueo final completo. No se acredita acceso ordinario ni escritura; tampoco se resuelve la brecha. Afirmaciones sujetas a la ejecución Chromium.

No se cambia el lector V2 ni se integra el diagnóstico experimental. Matriz previa y restricciones intactas. Pendiente CI **446** (68+144+234); ningún ensayo físico adicional requerido. Acreditar P7.2 antes de avanzar a P7.3.
