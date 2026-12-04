# Registro de pruebas físicas — RC1 M2 fase 3

Base congelada: c22bebe5f57dd716e31cfc1e964ee11e71a47faf. Protocolo: [protocolo-dispositivos.md](protocolo-dispositivos.md). CI264: 353 pruebas automatizadas aprobadas. Este registro NO acredita ninguna prueba física hasta contar con evidencia.

## Entorno
| Dato | Computadora | Android |
|---|---|---|
| Modelo y versión del sistema operativo | Pendiente | Pendiente |
| Navegador y versión | Pendiente | Pendiente |
| Fecha y hora local | Pendiente | Pendiente |
| Origen aislado (URL local) | http://127.0.0.1:18765/ (captura aportada) | Pendiente |
| Modo navegador/PWA standalone | Edge; instalación PWA en ventana independiente confirmada por captura del operador | Pendiente |
| Service worker y funcionamiento offline | Recursos offline preparados; F04 PASS funcional en PWA con servidor detenido y red desconectada según evidencias del operador | Pendiente |
| SHA de la copia probada | c22bebe; cuatro blobs verificados en captura de PowerShell | Pendiente |
| Datos ficticios confirmados | Campaña de prueba; titular marca completadas las tareas con partidas e imagen ficticias | Pendiente |

## Resultados
Estados permitidos: PENDIENTE, PASS, FAIL, NO REPRODUCIDO, NO APLICA, BLOQUEADO. Cada resultado debe tener evidencia identificable. F19 no es ejecutable en V2 y no se considera aprobado.

| Caso | Computadora | Android | Evidencias / incidencia |
|---|---|---|---|
| F01 | PENDIENTE | PENDIENTE | Dos bautismos visibles en panel; titular confirma mediante lista de control creación, foto, bloqueo/desbloqueo y conservación. Titular confirma conservación al cerrar y reabrir al 100%. Pendiente inspección de estructura local prevista por protocolo. |
| F02 | PASS | PENDIENTE | Repetición completa satisfactoria declarada por operador: rechazo de contraseñas incorrectas, retrasos progresivos, acceso correcto y conservación de registros, expedición y fotografía. Tiempos exactos no cronometrados/comunicados. Incidencia C06-FOTO-01 no reproducida en repetición. |
| F03 | PASS | PENDIENTE | Operador confirma 12/12 comprobaciones de seis operaciones ordinarias online/offline sin reautenticación adicional, conforme a instrucciones de lista de control. Impresión física reportada previamente. |
| F04 | PASS | PENDIENTE | Captura PowerShell confirma puerto 18765 sin escucha; titular declara 9/9 comprobaciones satisfactorias: desconexión, PWA, desbloqueo, creación C, fotografía, expedición, cierre/reapertura offline y conservación de tres partidas y fotografías. |
| F05 | PASS | PENDIENTE | Operador confirma 9/9 comprobaciones: cancelación, contraseña incorrecta, cambio autorizado de inactividad (final 10 min), generación y verificación JSON/PDOC sin internet y conservación de registros/fotografías. |
| F06 | PASS | PENDIENTE | Operador confirma 8/8 comprobaciones: advertencia, cancelación conserva borrador, confirmación bloquea y descarta borrador, desbloqueo correcto, registros, fotografías y expediciones intactos. |
| F07 | PENDIENTE | PENDIENTE | Operador confirma bloqueo automático con opciones 2, 5 y 10 minutos y conservación de datos. Sin medición de tiempos; falta cuantificar margen temporal conforme al protocolo. Validación funcional satisfactoria. |
| F08 | PASS | PENDIENTE | Operador confirma 5/5: sesión abierta tras 45 s minimizada, bloqueo tras 70 s minimizada y al regresar de suspensión, desbloqueo correcto y conservación de registros, fotos y expediciones. |
| F09 | PASS | PENDIENTE | Operador confirma 7/7: limpieza de fotos, historial/ficha integral, vistas previas, búsquedas y corrección no guardada; nuevo acceso exige contraseña y datos archivados intactos. |
| F10 | PASS | PENDIENTE | Windows Chrome, tras restauración JSON F05: operador confirma 7/7 comprobaciones de archivo compartido, bloqueo bidireccional y en segundo plano, descarte remoto de borrador, nueva autenticación y conservación de datos. Incidencia Edge sigue sin causa confirmada. |
| F11 | PASS | PENDIENTE | Chrome Windows: bloqueo remoto y actualización tras archivar/corregir, sin sobrescritura observada; operador confirma 5/5 controles finales: cancelaciones de corrección, anulación y CSV sin efectos, solicitud de contraseña y conservación de datos. No se fuerza carrera simultánea en curso. |
| F12 | PASS | PENDIENTE | Windows Chrome: operador confirma 13/13 controles online y 14/14 offline; cancelación, contraseña incorrecta y correcta para corrección, anulación, configuración institucional y CSV; internet y servidor detenidos, conservación de registros, fotografías e historiales. |
| F13 | PASS | PENDIENTE | Windows Chrome: operador confirma 12/12 controles de generación/verificación JSON y PDOC, partida posterior, cancelación sin pérdida, restauración exacta en ambos formatos, respaldos preventivos, bloqueo/autenticación y conservación de fotos, expediciones, historiales e institución. |
| F14 | PASS | PENDIENTE | Windows Chrome: operador confirma 13/13 controles de cambio de contraseña maestra, respaldo previo y preventivo independiente, bloqueo de ambas pestañas, rechazo de clave anterior, acceso con nueva, conservación de datos y validez de respaldo histórico con su clave original. |
| F15 | PENDIENTE | PENDIENTE | — |
| F16 | PENDIENTE | PENDIENTE | — |
| F17 | PENDIENTE | PENDIENTE | — |
| F18 | PENDIENTE | PENDIENTE | — |
| F19 | BLOQUEADO | BLOQUEADO | V3 no activada; requisito 066 incompleto. |

## Ficha para cada caso
- ID y dispositivo:
- Fecha/hora y duración:
- SHA y versión del navegador:
- Estado inicial y conteos:
- Pasos realizados:
- Resultado esperado:
- Resultado observado:
- Estado final:
- Captura o evidencia identificable (sin datos reales ni contraseñas):
- Incidencia, si procede:
- Repetición y resultado:

## Medición de capacidad F17
| Dispositivo | Registros | Fotos | Tamaño respaldo JSON/PDOC | Desbloqueo | Respaldo | Restauración | Resultado |
|---|---:|---:|---|---|---|---|---|
| PC | 10 | — | — | — | — | — | PENDIENTE |
| PC | 50 | — | — | — | — | — | PENDIENTE |
| PC | 100 | — | — | — | — | — | PENDIENTE |
| Android | 10 | — | — | — | — | — | PENDIENTE |
| Android | 50 | — | — | — | — | — | PENDIENTE |
| Android | 100 | — | — | — | — | — | PENDIENTE |

## Dictamen
Pendiente de pruebas reales. No modificar matriz 051–080 sin evidencia específica. Mantener bloqueante 066 y demás límites registrados. Sin datos parroquiales reales, sin correlativos, migración principal, fusión ni publicación.

## Evidencia preliminar C06 — Windows, 3 de diciembre de 2026
Capturas aportadas por el titular en conversación: los cuatro blobs del candidato coinciden (INTEGRIDAD VERIFICADA); Python 3.14.10 responde; arranque manual aislado en Edge en 127.0.0.1:18765 muestra creación de archivo protegido, recursos offline preparados y botón Instalar ParroDoc. La política de scripts PowerShell impidió ejecutar el lanzador .ps1; se utilizó preparación manual sin cambiar dicha política. No se adjuntan capturas al repositorio. Encabezado muestra Módulo 1: se verificó que el texto literal figura en index.html del candidato c22bebe (blob 9dcab42825ad59fa7fa519b482cb986fb1cffd48); incidencia visual pendiente para futura versión, no cambiar candidato durante campaña. La versión exacta del navegador y SO queda por registrar. F01 todavía pendiente de creación, registros, foto y reapertura; F04 pendiente de desconexión real. No acreditar casos completos por arranque ni cambiar clasificación de matriz. Sin publicación ni datos reales.

## Evidencia de avance F01/F03 — Windows, 3 de diciembre de 2026
Captura del panel principal en conversación: 2 registros totales, 2 sacramentales, 2 bautismos, 0 administrativos, 1 expedición, 1 activa, 0 anuladas y 0 solicitudes de reimpresión. El titular informa «Incluso imprimí una»; impresión física reportada por operador, no imagen de salida impresa. Lista de control F01 marcada 8/8 por titular: creación, configuración, dos partidas, imagen de prueba, bloqueo manual, desbloqueo, conservación de partidas/foto. Captura acredita conteos, no muestra foto ni ciclo de reapertura. F01 queda pendiente de completar cierre/reapertura de pestaña en mismo perfil e inspección local de metadatos/estructura sin secretos; F03 pendiente de seis operaciones ordinarias y repetición offline. No se modificaron recursos congelados ni se adjuntaron capturas al repositorio. Sin datos reales, migración, correlativos, fusión ni publicación.

## Confirmación de persistencia tras cierre — Windows
El titular confirma en conversación «conservación al cerrar la aplicación al 100», en respuesta al procedimiento de cierre y reapertura en el mismo perfil, desbloqueo y comprobación de dos partidas, fotografía y expedición. Resultado funcional reportado satisfactorio; no se recibió captura adicional de reapertura. F01 conserva estado PENDIENTE únicamente por inspección de metadatos/estructura local del protocolo y datos exactos de entorno. No se modifica código ni clasificación de matriz. Próximo caso F02: retrasos progresivos y conservación ante contraseña errónea.

## Avance F02 — Windows
Resultados declarados por el titular mediante lista de control: 3/6 comprobaciones verificadas (desbloqueo con contraseña correcta, conservación de dos partidas, conservación de expedición). 3/6 pendientes (rechazo de contraseñas incorrectas, aparición de retrasos progresivos, conservación de fotografía). No se han comunicado tiempos observados ni fallo reproducido. Mantener F02 PENDIENTE hasta completar las comprobaciones; no inferir que los intentos incorrectos se realizaron. Sin modificación de código, candidato congelado ni matriz.

## Incidencia física C06-FOTO-01 — F02 Windows
El titular confirma: «Rechaza contraseñas incorrectas. Los retrasos son progresivos. La fotografía no la conserva». Con el informe anterior, cinco de seis comprobaciones declaradas satisfactorias; conservación de foto fallida. No se conocen tiempos exactos ni se ha observado la estructura persistente. F02 FAIL en alcance funcional reportado; F01 sigue pendiente y se debe volver a comprobar su componente fotográfico, que se había declarado satisfactorio previamente. No inferir borrado de bytes ni causa de la incidencia. Preservar perfil, origen y candidato c22bebe, no borrar almacenamiento ni reinstalar. Diagnóstico no destructivo antes de modificar código. Sin correlativos, migración, fusión ni publicación.

### C06-FOTO-01 — evidencia adicional de almacenamiento
Captura aportada por el operador: informe de almacenamiento indica 2 partidas sacramentales, 0 documentos administrativos, 0 fotografías, 0 revisiones. La recuperación de la partida muestra controles de adjunción sin imagen visible. El contador del informe se obtiene mediante photoExport sobre registros activos y no es prueba de ausencia de conjuntos residuales. Revisión estática: persistRows conserva photoSet; photoWrite vincula por conjunto e ID, y espera confirmación IDB. No se identifica todavía causa reproducida. Pendiente valor de «Residuos fotográficos» y confirmar si la adjunción inicial mostró miniatura/mensaje de fotografía vinculada; conservar estado sin limpieza ni re-adjunción hasta recoger esos datos. F02 FAIL, candidato intacto.

### C06-FOTO-01 — contador de residuos
Nueva captura del operador: residuos fotográficos 0, persistencia del origen no concedida, cuota 10240.79 MiB y disponible estimado 10240.00 MiB. Junto con contador activo 0, no se observa conjunto residual en el análisis mostrado. La falta de persistencia concedida no demuestra expulsión ni explica por sí sola la ausencia. Pendiente confirmar resultado de adjunción original. Procede repetir adjunción controlada de una sola imagen ficticia, verificar miniatura y mensaje de confirmación, consultar contador antes y después de bloqueo/desbloqueo; no ejecutar limpieza ni eliminar registros. F02 permanece FAIL hasta aclarar y repetir. Candidato sin cambios.

### C06-FOTO-01 — adjunción controlada y reapertura del registro
Captura aportada por el operador muestra sección «Fotografías», contador 1 y miniatura visible. El operador informa que la captura corresponde a después de cerrar el registro y volverlo a abrir. Adjunción y recuperación dentro de la sesión comprobadas en este recorrido. Falta cerrar la pestaña, abrir el mismo origen en una nueva pestaña del mismo perfil, desbloquear y verificar imagen y contador de almacenamiento. No se da por resuelta la incidencia inicial ni por aprobada F02 todavía. Candidato funcional intacto.

### C06-FOTO-01 — reapertura tras cerrar todo Edge
El operador informa cierre completo del navegador; captura posterior muestra «Crear archivo protegido» y dos campos de contraseña. No se acredita pérdida de datos: el arranque manual inicial utilizó --user-data-dir en carpeta temporal ParroDoc-C06-<GUID>/browser-profile y podría haberse abierto otro perfil al reiniciar Edge. Pendiente comprobar perfil original y mismo origen 127.0.0.1:18765; no crear archivo nuevo, borrar datos ni ejecutar lanzador que genere otro perfil. Conservar carpeta site y browser-profile. F01/F02 pendientes de diagnóstico; candidato intacto.

### C06-FOTO-01 — reapertura del perfil original satisfactoria
Tras la instrucción de reabrir Edge con el mismo --user-data-dir y origen local, el operador confirma «La fotografía sigue allí» y aporta captura con contador 1, miniatura visible y expedición de bautismo en la ficha integral. Se acredita conservación y recuperación de la fotografía en esta repetición tras cierre completo del navegador, según evidencia aportada. La pantalla previa de creación es compatible con apertura de otro perfil; no se demuestra pérdida del archivo. El episodio inicial de contador cero no queda explicado retrospectivamente. F02 requiere repetir intentos incorrectos con fotografía previamente comprobada y verificarla al desbloquear; F01 pendiente de inspección técnica prevista. No se modificó código ni candidato congelado.

### C06-FOTO-01 — repetición F02 satisfactoria
El titular declara «Hice todo de F02 y la foto sigue allí» tras la instrucción de bloquear, introducir cinco contraseñas incorrectas respetando retrasos, desbloquear correctamente y verificar fotografía. F02 Windows PASS funcional según declaración del operador, complementada por capturas previas de la foto conservada y el panel. No se recibieron mediciones exactas de los retrasos ni nueva captura de la repetición. Se conserva el FAIL histórico y se cierra C06-FOTO-01 como no reproducida en repetición controlada, sin atribuir causa definitiva al episodio inicial ni afirmar corrección de código. F01 sigue pendiente de inspección de estructura/metadatos; F03/F04 pendientes de completar. Candidato c22bebe intacto; Android pendiente; matriz sin reclasificación. Próximo: instalación PWA en el perfil original y comprobaciones F03/F04, sin crear otro archivo ni borrar almacenamiento.

### C06 — instalación PWA Windows, 3 de diciembre de 2026
Captura aportada tras instalación muestra ventana independiente titulada «ParroDoc · Secretaría parroquial», sin barra de direcciones, ficha integral de Mateo Alejandro Ficticio García con contador de una fotografía y miniatura; detrás se observan registros de Mateo y Sofía y una expedición. Evidencia de instalación/arranque en modo standalone y recuperación de datos del perfil de prueba, no de cierre/reapertura offline. Próximo: cerrar ficha, verificar recursos offline preparados, bloquear, cerrar PWA, detener únicamente servidor de pruebas Python, desconectar red y reabrir la misma PWA instalada, sin generar perfil nuevo. F04 pendiente; F02 PASS funcional; F01 pendiente de inspección técnica; F03 parcial. No se adjunta captura ni modifica código o candidato congelado.

### C06 — avance F04 Windows
El operador comunica «Ya lo probé sin internet y funciona muy bien». Funcionamiento offline reportado satisfactorio en la PWA instalada; no se detalla si el servidor Python estaba detenido ni si se creó un nuevo registro y se verificó tras cerrar y reabrir sin conexión. F04 pendiente de esas comprobaciones, sin alterar candidato c22bebe ni matriz. F02 PASS funcional.

### C06 — F04 Windows aprobada
Captura del operador muestra «SERVIDOR CERRADO» después de consultar Get-NetTCPConnection -LocalPort 18765 -State Listen. Posteriormente el titular registra 9/9 comprobaciones verificadas: servidor Python cerrado, internet desconectado, apertura de PWA instalada, desbloqueo, creación de tercera partida ficticia Daniel Andrés, adjunción fotográfica, expedición de certificación, cierre/reapertura offline y conservación de tres partidas y fotografías. F04 PASS funcional según declaración del operador y captura previa de servidor; no se recibió captura final del panel ni mediciones de duración. F02 y F04 PASS en Windows (2/18 casos completos); F01 pendiente de inspección técnica; F03 parcial, nueva evidencia de creación, foto y expedición offline, faltan búsqueda, recuperación y reimpresión explícitas y constancia de ausencia de reauth en seis operaciones online/offline. Android pendiente. No modificar código, candidato c22bebe ni clasificación matriz. Sin correlativos, migración principal, fusión o publicación.

### C06 — F03 Windows aprobada
El titular registra explícitamente las seis operaciones ordinarias (crear partida, recuperar, consultar fotografía, buscar por nombre, expedir y reimprimir certificación), todas verificadas online y offline (12/12). La lista de control instruía marcar solamente operaciones correctas sin contraseña adicional. PASS funcional según declaración del operador; no se recibe nueva captura ni tiempos. F02/F03/F04 PASS: 3/18 Windows, Android pendiente. F01 pendiente de inspección técnica, F05 siguiente (cambio de tiempo 10→2 minutos con cancelación/error/acierto y respaldos JSON/PDOC offline). Candidato intacto; sin correlativos, migración, fusión ni publicación.

### C06 — avance F05 Windows: configuración de seguridad
Tras instrucciones de probar cambio desde 2 a 5 minutos con cancelación, contraseña incorrecta y contraseña correcta, el titular confirma «Eso ya está y lo dejé en 10 min». Se registra resultado funcional de los tres escenarios según declaración del operador, con preferencia final de 10 minutos. No se recibió captura final ni medición temporal; F07 (bloqueo automático real) no acreditada. F05 pendiente de respaldos JSON/PDOC sin conexión, verificación y conservación de registros/fotografías. Candidato intacto.

### C06 — avance F05 Windows: respaldos verificados
Captura del Explorador de Windows muestra descargas ParroDoc-respaldo y ParroDoc-bloques del 3 de diciembre de 2026 a las 16:40. Tras instrucciones de verificar cada archivo desde ParroDoc sin restaurarlo, operador confirma «De ambos dice Válido». Generación y verificación funcional de JSON y PDOC acreditadas por captura y declaración, respectivamente. No se recibió captura de los mensajes ni confirmación explícita de red desconectada durante este procedimiento o de los conteos finales. F05 permanece pendiente de estas dos confirmaciones; no se ha probado restauración (F13). Candidato intacto. No se adjuntan respaldos ni credenciales.

### C06 — F05 Windows aprobada
El titular confirma explícitamente las nueve comprobaciones de F05, incluida la ejecución sin internet y la conservación de todos los registros y fotografías. Evidencia complementaria: captura previa de los dos archivos descargados, declaración de resultado «Válido» para ambos y confirmación de los tres escenarios de configuración. PASS funcional según declaración del operador; no se acredita restauración efectiva (F13) ni bloqueo automático cronometrado (F07). F02–F05 PASS: 4/18 Windows; F01 pendiente de inspección técnica y Android pendiente. Candidato c22bebe intacto, matriz sin reclasificación. Próximo F06: borrador y bloqueo manual con cancelación y confirmación. Sin correlativos, migración principal, fusión ni publicación.

### C06 — F06 Windows aprobada
El titular registra explícitamente 8/8 comprobaciones satisfactorias de protección de borradores y bloqueo manual: advertencia de cambios no guardados, cancelación sin bloqueo ni pérdida de borrador, confirmación con bloqueo, desbloqueo correcto y descarte de borrador, conservación de registros, fotos y expediciones previamente archivados. PASS funcional según declaración del operador; sin captura adicional. F02–F06 PASS: 5/18 Windows; F01 pendiente de inspección técnica; Android pendiente. Próximo F07: bloqueo por inactividad visible a 10, 2 y 5 minutos, cronometrado externamente, sin confundir segundo plano. Candidato c22bebe intacto; matriz sin reclasificación; sin correlativos, migración principal, fusión ni publicación.

### C06 — F07 Windows: validación funcional satisfactoria
El titular registra bloqueo automático verificado con las tres opciones (2, 5 y 10 minutos), tiempo observado «No medido» en cada caso y conservación de datos verificada. Se acreditan las cuatro comprobaciones funcionales según declaración del operador, no la precisión temporal. F07 permanece PENDIENTE de medición externa del tiempo y margen de temporización exigidos por el protocolo. No se considera fallo. F02–F06 PASS: 5/18 Windows; F01 pendiente de inspección técnica. Se puede avanzar F08 sin repetir ahora las tres esperas; completar mediciones antes del cierre. Android pendiente. Candidato c22bebe intacto, matriz sin reclasificación. Sin correlativos, migración principal, fusión ni publicación.

### C06 — F08 Windows aprobada
El titular declara satisfactorias las cinco comprobaciones de F08: permanece desbloqueado tras 45 segundos minimizado, se bloquea tras 70 segundos minimizado, exige desbloqueo al regresar de suspensión del equipo según procedimiento indicado, admite contraseña correcta y conserva registros, fotografías y expediciones. PASS funcional según declaración del operador; no se aporta medición independiente ni captura adicional. No implica ejecución de JavaScript durante suspensión. F02–F06 y F08 PASS: 6/18 Windows; F01 pendiente de inspección técnica, F07 funcional satisfactorio con medición temporal pendiente; Android pendiente. Próximo F09: limpieza de vistas confidenciales en rondas separadas. Candidato c22bebe intacto, matriz sin reclasificación. Sin correlativos, migración principal, fusión ni publicación.

### C06 — F09 Windows aprobada
El titular declara verificadas las siete comprobaciones de F09: limpieza de fotografías abiertas, historial y ficha integral, vistas previas, resultados de búsqueda y corrección no guardada; solicitud de contraseña al recuperar acceso y conservación de todos los datos archivados. PASS funcional según declaración del operador; sin captura adicional ni comprobación de borrado físico de memoria. F02–F06, F08 y F09 PASS: 7/18 Windows; F01 pendiente de inspección técnica, F07 pendiente de mediciones temporales; Android pendiente. Próximo F10: bloqueo coordinado entre dos pestañas del mismo perfil/origen. Candidato c22bebe intacto; matriz sin reclasificación. Sin correlativos, migración principal, fusión ni publicación.

### C06 — F10: incidencia de acceso al entorno Windows
Capturas del operador muestran ERR_CONNECTION_REFUSED con servidor detenido, posteriormente pantalla de creación de archivo protegido tras reiniciar servidor. La comprobación de Default no encuentra esa carpeta; búsqueda de solo lectura encuentra Profile 1/IndexedDB en el directorio temporal original. Al intentar abrir Profile 1 persiste pantalla de creación. Existencia de IndexedDB no prueba presencia del archivo protegido. Pendiente identificar perfil y origen, sin afirmar pérdida ni defecto de aplicación. No se autoriza crear archivo nuevo ni restaurar sobre almacenamiento original. F10 no ejecutada; F02–F06/F08/F09 conservan resultados históricos, F01/F07 pendientes. Candidato intacto.

### C06 — F10: segundo perfil localizado, recuperación alternativa
Búsqueda de solo lectura del operador identifica IndexedDB del origen localhost:18765 en perfil temporal Profile 1 y Edge habitual Default (ruta http_127.0.0.1_18765.indexeddb.leveldb). Captura posterior confirma que Default también muestra creación de archivo protegido. No se acredita pérdida ni causa. Se indica conservar ambos perfiles intactos y preparar Chrome como entorno separado; restaurar respaldo F05 únicamente sobre un archivo ficticio nuevo, con verificación previa y respaldo preventivo. Restauración aún no ejecutada ni acreditada como F13. Registrar continuidad y recuentos antes de retomar F10. Sin cambios de código.

### C06 — Recuperación de continuidad Windows en Chrome
El operador confirma explícitamente 6/6 comprobaciones: restauración completada, partidas sacramentales, fotografías, expediciones y datos institucionales recuperados, y desbloqueo con contraseña correcta. Se sigue el procedimiento indicado de crear un archivo de pruebas nuevo en Chrome y restaurar JSON F05, preservando los perfiles Edge. Evidencia por declaración del operador; no se aportan recuentos exactos, captura de restauración ni versión de Chrome. Se recupera el estado del respaldo, no necesariamente cambios posteriores. Esta restauración funcional constituye evidencia parcial de F13, no aprobación del caso completo. F10 pendiente de ejecutar en dos pestañas del mismo perfil Chrome. Incidencia de Edge sin causa confirmada; no se acredita pérdida ni recuperación del almacenamiento original. F02–F06, F08 y F09 conservan resultados históricos en Windows (7/18); F01 y F07 parciales. Candidato intacto, sin correlativos, migración principal, fusión ni publicación.

### C06 — F10 Windows (Chrome) aprobada
El titular confirma las siete comprobaciones de F10 en dos pestañas Chrome: mismo archivo, bloqueo A→B y B→A, coordinación con pestaña en segundo plano, descarte de borrador remoto, contraseña exigida en ambas y conservación de registros, fotografías y expediciones. PASS funcional según declaración del operador, sin captura o medición independiente. La recuperación JSON previa permite continuidad de las pruebas; no acredita recuperación del almacenamiento Edge original. F02–F06, F08–F10 PASS: 8/18 Windows; F01, F07 y F13 parciales. Android pendiente. Próximo F11: conflicto de estado obsoleto y cancelación de operaciones sensibles. Candidato intacto; matriz sin reclasificación. Sin correlativos, migración principal, fusión ni publicación.

### C06 — F11 Windows Chrome: incidencia durante prueba
Operador informa que al intentar agregar una partida con dos pestañas abiertas se cerraba y no permitía abrir; en B observa cambios sin archivar y al intentar guardar modificación recibe mensaje de que la edición se incorporará en etapa posterior. Captura muestra diálogo nativo Chrome de confirmación de recarga por cambios no guardados. Código congelado contiene guardia beforeunload/dirty y rechazo de edición directa de documentos archivados; no prueba por sí solo el flujo de corrección formal ni conflicto de concurrencia. Pendiente confirmar si nueva partida se archivó, reproducir con pasos controlados y distinguir recarga de bloqueo. No se acredita F11 ni se modifica candidato.

### C06 — F11 Windows Chrome: sincronización tras escrituras confirmada
El operador aclara las observaciones anteriores: (1) al archivar una nueva partida en B, A se bloquea y, tras desbloquear A, aparece la nueva partida; (2) al guardar una corrección formal en A, B se bloquea y, tras desbloquear B, aparece la modificación. Se acredita según declaración del operador el bloqueo de la otra pestaña y la recuperación del estado actualizado en ambas direcciones, sin pérdida aparente de esas escrituras. No se acredita una carrera simultánea ni el rechazo de una escritura obsoleta en curso. El comportamiento anterior de cierre se distingue ahora del bloqueo de sesión remota. F11 pendiente de cancelaciones de corrección, anulación y exportación CSV, comprobación de autenticación y conservación final. Corrección autorizada positiva aporta evidencia parcial a F12, sin aprobación de ese caso. F02–F06, F08–F10 mantienen PASS (8/18); candidato intacto; sin correlativos, migración principal, fusión ni publicación.

### C06 — F11 Windows Chrome aprobada en alcance funcional
El operador confirma explícitamente los cinco controles finales: cancelar corrección sin guardar, cancelar anulación, cancelar CSV sin descarga, las tres operaciones solicitan contraseña y conservación de registros/fotografías/expediciones. Junto con la evidencia anterior de bloqueo remoto tras escrituras y recuperación de estado actualizado, se acredita PASS funcional F11. El mecanismo de bloqueo remoto impide operar con la sesión anterior; no se ha forzado una carrera de escrituras en curso y no se afirma cobertura de todos los conflictos. Evidencia por declaración del operador. F02–F06 y F08–F11 PASS: 9/18 Windows; F01/F07/F12/F13 parciales. Android pendiente. Próximo F12: autorizaciones sensibles, cancelación/clave errónea/correcta y repetición offline en copia de prueba. Candidato intacto, matriz sin reclasificación; sin correlativos, migración principal, fusión ni publicación.

### C06 — F12 Windows Chrome: fase online satisfactoria
El operador confirma explícitamente los doce escenarios de autenticación (cancelación, contraseña incorrecta y correcta para corrección de partida, anulación de certificación, configuración institucional y exportación CSV), además de conservación de registros e historiales: 13/13 controles online. Evidencia por declaración del operador, sin captura nueva. F12 permanece PENDIENTE hasta repetir los escenarios offline en copia de prueba y comprobar conservación de historiales. Se recomienda respaldar estado actual y usar expediente/expedición ficticios distintos para evitar alterar resultados previos; custodiar CSV/PDF fuera del archivo cifrado. F02–F06 y F08–F11 PASS: 9/18 Windows; F01/F07/F12/F13 parciales; Android pendiente. Candidato intacto, matriz sin reclasificación; sin correlativos, migración principal, fusión ni publicación.

### C06 — F12 Windows Chrome aprobada
El titular confirma expresamente los doce escenarios offline de cancelación, contraseña incorrecta y correcta en las cuatro operaciones sensibles, además de internet y servidor desconectados y conservación de registros, fotografías e historiales (14/14). Con las 13/13 comprobaciones online previas, F12 obtiene PASS funcional (27/27 controles declarados por el operador). No se aporta captura adicional ni verificación instrumental independiente de la desconexión; no se afirma cobertura de otras operaciones sensibles. F02–F06 y F08–F12 PASS: 10/18 Windows; F01, F07 y F13 parciales. Android pendiente. Próximo F13: comparar restauración JSON/PDOC con estado previo, datos agregados y cancelación segura; conservar respaldos externos. Candidato intacto; matriz sin reclasificación; sin correlativos, migración principal, fusión ni publicación.

### C06 — F13 Windows Chrome aprobada
El titular declara explícitamente satisfactorias las doce comprobaciones de F13: generación/verificación de nuevos respaldos JSON y PDOC, creación de partida posterior, cancelación de restauración en ambos formatos conservando esa partida, restauración efectiva de ambos formatos recuperando estado anterior, respaldos preventivos, bloqueo y autenticación después de restaurar, conservación de fotografías, expediciones, historiales y datos institucionales. PASS funcional según declaración del operador; no se aportan recuentos numéricos, archivos ni capturas adicionales, por lo que no se acredita comparación instrumental byte a byte. Complementa evidencia previa de recuperación JSON en Chrome. F02–F06 y F08–F13 PASS: 11/18 Windows; F01 y F07 parciales; F14–F18 pendientes; Android pendiente. Próximo F14: cambio de contraseña maestra con respaldo preventivo independiente, rechazo de antigua, acceso con nueva, conservación y bloqueo remoto, validez de respaldo histórico. Candidato intacto; matriz sin reclasificación; sin correlativos, migración principal, fusión ni publicación.

### C06 — F14 Windows Chrome aprobada
El titular confirma explícitamente las trece comprobaciones de F14: generación/verificación de respaldo previo, autenticación anterior, establecimiento/confirmación de nueva contraseña, respaldo preventivo independiente, cambio satisfactorio, bloqueo de ambas pestañas, rechazo de contraseña anterior, acceso con nueva, conservación de partidas, fotografías, expediciones/historiales e institución, y respaldo histórico válido con su contraseña original. PASS funcional según declaración del operador; sin captura adicional ni inspección instrumental del recifrado. F02–F06 y F08–F14 PASS: 12/18 Windows; F01/F07 parciales, F15–F18 pendientes; Android pendiente. Próximo F15 exclusivamente en copia desechable aislada, verificar cancelación y eliminación lógica con respaldo externo; conservar archivo habitual y respaldos. Candidato intacto, matriz sin reclasificación; sin correlativos, migración principal, fusión ni publicación.
