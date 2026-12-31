# R06.1 — Cierre de R05.3 y dictamen preliminar

30/12/2026. Candidato e8cd73091eaf8fe028e2c2239740e88355a16bf9, árbol 09a7ec2310a361240f692a6a13a202721823338d. R05.3f3 [CI 52858214979](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52858214979), job 163632795577 verde observado: 212 Node (68+144), 1/1 entrega (R053_DELIVERY_CSP_OK), 355/355 regresión, 22 identidades/462 rechazos cruzados, alcance exacto. Dos casos A/B y transición de legado aprobados en [CI 52854954208](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52854954208), job 163621722105, permanecen byte-idénticos. 570 pruebas únicas acumuladas sobre producto idéntico (212+358), no en una sola ejecución. R05 cierra en alcance sintético automatizado; F19 y promoción pendientes.

## Puertas concretas
- `gateMode()` crea archivo protegido anterior desde origen vacío; `rcGateRead()` reconoce atómico sólo si ya existe estructura. `rcAtomicReinitCheck()` y `rcAtomicReinitUI()` requieren marcador eliminado solitario. Fixtures de CI no acreditan primera creación atómica ordinaria. R06.2 debe permitir arranque atómico explícito desde origen verificado vacío, sin cambiar ni tocar legado, con control de inventario, cancelación, carrera, recarga y preservación.
- `issueCommit` bloquea expedición definitiva atómica. No activar correlativos ni expedición definitiva sin definir alcance y autorización separada.
- 118/119/130: transición principal, archivos/residuos históricos siguen sujetos a preservación y autorización, no limpiar. 
- F19 sólo candidato verificado, origen aislado, perfil desechable Windows/Chrome, datos ficticios, sin credenciales reales. Host final no elegido; no se presume CSP real de otro host.

## Cotejo individual de las 102 filas P/B
Fuente [matriz consolidada](../m2/matriz-consolidada-001-250.md), [registro de riesgos](../m2/registro-riesgos-p123.md), documentos R01–R05. Los 148 V históricos conservan su alcance, los 87 P/15 B se cotejan individualmente por bloque de evidencia y reserva. Referencia de grupo no equivale a una prueba individual directa; no reclasificar automáticamente. 

| Nº | Estado histórico | Literal | Evidencia y reserva |
|---|---|---|---|
| 011 | P | Identificar todas las categorías de información confidencial. | G01: R01, P9.1/P10.1: inventario ampliado; revisión exhaustiva y medición KDF física pendientes. |
| 012 | P | Identificar los puntos de acceso a los datos. | G01: R01, P9.1/P10.1: inventario ampliado; revisión exhaustiva y medición KDF física pendientes. |
| 030 | P | Mantener el acceso a archivos anteriores con contraseñas válidas, ofreciendo su actualización segura. | G02: R02.2/R04.1: cifrado/rotación y CAS; compatibilidad legado, actualización parámetros, presupuesto IV y arquitectura pendiente. |
| 034 | P | Medir el tiempo de derivación en dispositivos móviles y computadoras. | G01: R01, P9.1/P10.1: inventario ampliado; revisión exhaustiva y medición KDF física pendientes. |
| 036 | P | Garantizar sales independientes para los contextos criptográficos correspondientes. | G02: R02.2/R04.1: cifrado/rotación y CAS; compatibilidad legado, actualización parámetros, presupuesto IV y arquitectura pendiente. |
| 039 | P | Mantener compatibilidad con los parámetros criptográficos anteriores. | G02: R02.2/R04.1: cifrado/rotación y CAS; compatibilidad legado, actualización parámetros, presupuesto IV y arquitectura pendiente. |
| 040 | P | Implementar un mecanismo seguro y versionado de actualización de parámetros. | G02: R02.2/R04.1: cifrado/rotación y CAS; compatibilidad legado, actualización parámetros, presupuesto IV y arquitectura pendiente. |
| 044 | P | Impedir la reutilización de vectores de inicialización con una misma clave. | G02: R02.2/R04.1: cifrado/rotación y CAS; compatibilidad legado, actualización parámetros, presupuesto IV y arquitectura pendiente. |
| 049 | P | Evaluar e implementar, si resulta viable, una clave de datos independiente protegida por la contraseña maestra. | G02: R02.2/R04.1: cifrado/rotación y CAS; compatibilidad legado, actualización parámetros, presupuesto IV y arquitectura pendiente. |
| 050 | P | Impedir que un fallo criptográfico sobrescriba o destruya el archivo válido. | G02: R02.2/R04.1: cifrado/rotación y CAS; compatibilidad legado, actualización parámetros, presupuesto IV y arquitectura pendiente. |
| 053 | P | Limitar la exposición de material criptográfico en memoria. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 054 | P | Eliminar las referencias accesibles a las claves al bloquear la aplicación. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 055 | P | Invalidar operaciones asíncronas pertenecientes a sesiones anteriores. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 056 | P | Impedir la reutilización de sesiones cerradas. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 064 | P | Impedir autenticaciones simultáneas incompatibles. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 066 | B | Exigir autenticación adicional para las diez operaciones sensibles aprobadas. | 066: R04.2/3: diez categorías aprobadas en atómico sintético; F19 y entrada habitual pendientes. |
| 067 | P | Vincular cada autorización adicional a la operación concreta que la solicita. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 068 | P | Invalidar autorizaciones adicionales al cancelar, bloquear o cambiar de sesión. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 069 | P | Verificar la autenticación y las operaciones sensibles sin conexión. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 079 | P | Cancelar o invalidar operaciones pendientes de sesiones anteriores. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 089 | P | Impedir cambios concurrentes incompatibles. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 091 | B | Incorporar una clave de recuperación como función opcional. | 091: R04.1/3: recuperación opcional integrada; F19 y entrada habitual pendientes. |
| 092 | P | Generar claves de recuperación con suficiente entropía criptográfica. | G04: R04.1/3: generación/custodia/reset; F19 y custodia física pendientes, no revoca copias antiguas. |
| 093 | P | Mostrar la clave únicamente durante su generación o regeneración autorizada. | G04: R04.1/3: generación/custodia/reset; F19 y custodia física pendientes, no revoca copias antiguas. |
| 094 | P | Solicitar confirmación de que el usuario ha guardado la clave. | G04: R04.1/3: generación/custodia/reset; F19 y custodia física pendientes, no revoca copias antiguas. |
| 095 | P | Impedir el almacenamiento de la clave de recuperación en texto plano. | G04: R04.1/3: generación/custodia/reset; F19 y custodia física pendientes, no revoca copias antiguas. |
| 096 | B | Permitir establecer una nueva contraseña mediante una clave de recuperación válida. | 096: R04.1/3: reset y revocación de clave activa; F19 pendiente. |
| 097 | P | Rechazar claves incorrectas, alteradas o revocadas para el archivo activo. | G04: R04.1/3: generación/custodia/reset; F19 y custodia física pendientes, no revoca copias antiguas. |
| 098 | P | Permitir regenerar o desactivar la recuperación mediante autenticación adicional. | G04: R04.1/3: generación/custodia/reset; F19 y custodia física pendientes, no revoca copias antiguas. |
| 099 | P | Impedir contraseñas universales, puertas traseras y mecanismos externos de recuperación. | G04: R04.1/3: generación/custodia/reset; F19 y custodia física pendientes, no revoca copias antiguas. |
| 107 | B | Detectar y eliminar persistencia innecesaria de información confidencial en texto plano. | 107: R02.2/R05.2: cifrado atómico; ruta de entrada legado y residuos históricos no resueltos. |
| 109 | P | Comprobar la integridad de las operaciones transaccionales. | G05: R02.2 c4–c8/R04.3/R05.3: persistencia/atomicidad; legado, residuos y F19 pendientes. |
| 110 | P | Verificar la protección de los datos después de cerrar y volver a abrir el navegador. | G05: R02.2 c4–c8/R04.3/R05.3: persistencia/atomicidad; legado, residuos y F19 pendientes. |
| 116 | P | Limitar las preferencias sin cifrar a información no confidencial. | G05: R02.2 c4–c8/R04.3/R05.3: persistencia/atomicidad; legado, residuos y F19 pendientes. |
| 118 | B | Migrar de forma segura la configuración institucional confidencial hacia almacenamiento cifrado. | 118: R02.2: configuración cifrada atómica; transición ordinaria de legado no integrada/autorizada. |
| 119 | B | Limpiar los datos temporales y restos de migraciones cuando sea posible. | 119: R02.2 c5–c8: rechazo de residuos; cápsula/inventario y disposición autorizada pendientes. |
| 120 | B | Verificar el comportamiento ante manipulación del almacenamiento local. | 120: R02.2/R04.3: manipulación y CAS; legado y rollback integral fuera de garantía. |
| 124 | B | Validar los formatos de imagen admitidos. | 124: R03.1/3/4: formatos estáticos aprobados; origen legado y arranque normal pendientes. |
| 125 | B | Rechazar imágenes dañadas o archivos que simulen ser fotografías. | 125: R03.1/3/4: rechazo de imágenes dañadas/simuladas; legado pendiente. |
| 126 | P | Evaluar los metadatos EXIF sin alterar indebidamente las imágenes originales. | G06: R03.1/3/4: imágenes; metadatos/recursos y origen legado no exhaustivos. |
| 127 | B | Proteger las miniaturas y demás representaciones derivadas. | 127: R03.1/4: derivados cifrados ligados al original; miniaturas antiguas no reconciliadas. |
| 128 | P | Revocar las URL temporales y liberar recursos cuando corresponda. | G06: R03.1/3/4: imágenes; metadatos/recursos y origen legado no exhaustivos. |
| 130 | B | Mantener compatibilidad con las fotografías de archivos anteriores. | 130: R03.1/3/4: compatibilidad sintética; transición de fotos anteriores no probada. |
| 131 | P | Proteger los registros de bautismo. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 132 | P | Proteger los registros de confirmación. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 133 | P | Proteger los registros de matrimonio. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 134 | P | Proteger los registros de primera comunión. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 135 | P | Proteger los datos personales de padres, padrinos, testigos y demás personas registradas. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 136 | P | Proteger las transcripciones literales de las partidas. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 137 | P | Preservar y proteger las referencias originales de tomo, folio y partida. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 139 | B | Impedir consultas y búsquedas sacramentales desde sesiones bloqueadas. | 139: R02.1/2/R04.3/R05.1/3: revocación y salidas; entrada ordinaria y entrega pendientes. |
| 141 | P | Proteger las constancias de charlas prebautismales. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 142 | P | Proteger las delegaciones matrimoniales. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 143 | P | Proteger los permisos de bautismo. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 144 | P | Proteger los permisos de confirmación. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 145 | P | Proteger las licencias matrimoniales. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 146 | P | Proteger las ocho modalidades de cartas y correspondencia. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 147 | P | Proteger las siete modalidades de constancias. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 148 | P | Proteger identificaciones personales y datos de contacto. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 149 | P | Proteger los textos libres y las observaciones administrativas. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 152 | P | Proteger los motivos y justificaciones de las correcciones. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 153 | P | Proteger los documentos expedidos. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 155 | P | Proteger el historial de solicitudes de reimpresión. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 156 | P | Proteger el historial de anulaciones. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 157 | P | Proteger la identidad declarada de los responsables. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 169 | P | Incorporar recordatorios locales y registrar la fecha del último respaldo generado, sin afirmar que se guardó físicamente si no puede comprobarse. | G08: R05.2: panel y verificación; decisión recordatorios/custodia real pendiente. |
| 173 | P | Validar su estructura, versión y referencias internas. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 174 | P | Comprobar la integridad de registros, documentos e historiales. | G07: R03.2/4/R04.2/3/R05.1: 24 modelos, diagnóstico y salidas; no expedición atómica definitiva ni validación canónica/historial legado. |
| 175 | P | Comprobar la integridad de fotografías y configuración institucional. | G06: R03.1/3/4: imágenes; metadatos/recursos y origen legado no exhaustivos. |
| 178 | B | Rechazar marcadores inconsistentes o manipulados. | 178: R02.2a–c8: marcador/recibo/CAS; legado y rollback integral pendientes. |
| 180 | P | Garantizar que una restauración fallida no exponga datos ni destruya el archivo válido. | G05: R02.2 c4–c8/R04.3/R05.3: persistencia/atomicidad; legado, residuos y F19 pendientes. |
| 188 | P | Rechazar direcciones y protocolos ejecutables no autorizados. | G09: R03/R05.3: validación y CSP de servidor de ensayo; host definitivo pendiente. |
| 191 | P | Diseñar una política CSP compatible con ParroDoc. | G09: R03/R05.3: validación y CSP de servidor de ensayo; host definitivo pendiente. |
| 192 | P | Restringir los orígenes autorizados de scripts. | G09: R03/R05.3: validación y CSP de servidor de ensayo; host definitivo pendiente. |
| 193 | P | Restringir las conexiones externas innecesarias. | G09: R03/R05.3: validación y CSP de servidor de ensayo; host definitivo pendiente. |
| 194 | P | Restringir contenido incrustado no autorizado. | G09: R03/R05.3: validación y CSP de servidor de ensayo; host definitivo pendiente. |
| 195 | P | Revisar y reducir los scripts y estilos en línea cuando corresponda. | G09: R03/R05.3: validación y CSP de servidor de ensayo; host definitivo pendiente. |
| 196 | P | Restringir el envío de formularios hacia destinos externos. | G09: R03/R05.3: validación y CSP de servidor de ensayo; host definitivo pendiente. |
| 199 | P | Comprobar compatibilidad con la generación documental y la impresión. | G10: R05.1/R04.2/R05.3: impresión y CSV; cliente físico, todos los modelos y custodia pendientes. |
| 202 | P | Inventariar las dependencias utilizadas para pruebas. | G11: R01/R05.3: dependencias y huellas; artefacto físico, SO/navegador y revisión histórica pendientes. |
| 203 | P | Identificar y fijar las versiones correspondientes. | G11: R01/R05.3: dependencias y huellas; artefacto físico, SO/navegador y revisión histórica pendientes. |
| 204 | P | Evaluar vulnerabilidades conocidas en las dependencias. | G11: R01/R05.3: dependencias y huellas; artefacto físico, SO/navegador y revisión histórica pendientes. |
| 206 | P | Verificar la integridad de los recursos distribuidos. | G11: R01/R05.3: dependencias y huellas; artefacto físico, SO/navegador y revisión histórica pendientes. |
| 207 | P | Evaluar y aplicar referencias SHA inmutables para las acciones de CI cuando corresponda. | G11: R01/R05.3: dependencias y huellas; artefacto físico, SO/navegador y revisión histórica pendientes. |
| 209 | P | Impedir la exposición de contraseñas, secretos o información parroquial en el repositorio y en CI. | G11: R01/R05.3: dependencias y huellas; artefacto físico, SO/navegador y revisión histórica pendientes. |
| 214 | P | Comprobar la actualización segura de recursos. | G12: R05.3f1/f3: A/B, espera/versiones y caché; host final, versión legada y red física pendientes. |
| 215 | P | Eliminar cachés obsoletas sin eliminar los archivos parroquiales. | G12: R05.3f1/f3: A/B, espera/versiones y caché; host final, versión legada y red física pendientes. |
| 216 | P | Evaluar los riesgos de pestañas abiertas con versiones anteriores. | G12: R05.3f1/f3: A/B, espera/versiones y caché; host final, versión legada y red física pendientes. |
| 219 | P | Impedir la sincronización externa no autorizada de información parroquial. | G12: R05.3f1/f3: A/B, espera/versiones y caché; host final, versión legada y red física pendientes. |
| 220 | P | Comprobar la conservación de datos y funciones después de actualizar la aplicación. | G12: R05.3f1/f3: A/B, espera/versiones y caché; host final, versión legada y red física pendientes. |
| 224 | P | Proteger y limpiar las vistas previas al bloquear la aplicación. | G03: R02.1/2, R04.2/3, R05.1/3: guardas y revocación; alcance legado/PC y límites de memoria pendientes. |
| 225 | P | Gestionar de forma segura los recursos temporales de impresión. | G10: R05.1/R04.2/R05.3: impresión y CSV; cliente físico, todos los modelos y custodia pendientes. |
| 226 | P | Advertir que los PDF generados pueden contener información sin cifrar. | G10: R05.1/R04.2/R05.3: impresión y CSV; cliente físico, todos los modelos y custodia pendientes. |
| 228 | P | Impedir la ejecución de fórmulas maliciosas mediante exportaciones CSV. | G10: R05.1/R04.2/R05.3: impresión y CSV; cliente físico, todos los modelos y custodia pendientes. |
| 229 | P | Impedir correlativos, códigos QR, códigos de barras e identificadores técnicos impresos. | G10: R05.1/R04.2/R05.3: impresión y CSV; cliente físico, todos los modelos y custodia pendientes. |
| 231 | P | Incorporar un panel centralizado que muestre el estado real de protección del archivo. | G08: R05.2: panel y verificación; decisión recordatorios/custodia real pendiente. |
| 234 | P | Incorporar controles para administrar la recuperación opcional de acceso. | G04: R04.1/3: generación/custodia/reset; F19 y custodia física pendientes, no revoca copias antiguas. |
| 236 | B | Incorporar un historial local protegido de acontecimientos de seguridad, sin contraseñas ni datos sacramentales. | 236: R05.2/3: historia optativa cifrada; activación/entorno real pendiente. |
| 238 | P | Verificar la ausencia de publicidad, telemetría, rastreadores y transmisión automática de datos parroquiales. | G12: R05.3f1/f3: A/B, espera/versiones y caché; host final, versión legada y red física pendientes. |
| 247 | B | Resolver las vulnerabilidades críticas y altas conocidas antes de aprobar el módulo. | 247: R06: NO satisfecho; condiciones obligatorias y F19 pendientes, no promover. |
| 249 | P | Ejecutar y documentar la validación funcional manual del usuario. | G14: F19/P12.4: prueba PC pendiente, F17 parcial documental; Android fuera del alcance. |
| 250 | P | Elaborar el informe definitivo, verificar las condiciones de cierre y solicitar aprobación expresa del módulo 2. | G15: R06: puerta 247 no satisfecha y aprobación expresa pendiente. |

## Próxima ejecución
R06.2: arranque normal de prueba desde origen vacío, ensayo negativo no destructivo y regresión sólo por cambio funcional. R06.3: kit de ensayo PC con los cuatro recursos/cabeceras exactos y F19 agrupada, revisión de condiciones de uso y alcance legado/expedición. Dictamen final únicamente tras resolver obligaciones o aceptar límites admisibles de forma expresa. Sin migración principal, correlativos, fusión, publicación o datos reales. Este commit exclusivamente documental y verificador, no cambia producto ni repite regresión verde.
