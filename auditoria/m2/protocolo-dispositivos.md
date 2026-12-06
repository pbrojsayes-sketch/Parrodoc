# Protocolo de validación física — RC1 M2 fase 3
Estado vigente (2026-12-06): campaña funcional Windows concluida con limitaciones; Android no ejecutado, fuera del alcance obligatorio por decisión del titular. Base congelada: c22bebe5f57dd716e31cfc1e964ee11e71a47faf, rama rc1-m2-seguridad; CI264 47152532738, 68+144+141=353 aprobadas. No usar datos parroquiales reales. No publicar, fusionar, activar V3 ni correlativos.

## A. Preparar entorno aislado
- Obtener exclusivamente el ZIP del commit congelado: https://github.com/pbrojsayes-sketch/Parrodoc/archive/c22bebe5f57dd716e31cfc1e964ee11e71a47faf.zip (autenticación GitHub si corresponde). Descomprimir en una carpeta nueva. Conservar ZIP original y anotar SHA; opcionalmente calcular hashes SHA256 de los cuatro archivos.
- Copiar index.html, sw.js, manifest.webmanifest e icon.svg a una carpeta nueva de prueba. No editar archivos de esta base. No servir el repositorio completo ni archivos de respaldo.
- Windows: abrir PowerShell en esa carpeta; comprobar que puerto 18765 no se utiliza. Ejecutar `py -3 -m http.server 18765 --bind 127.0.0.1` (alternativa `python -m http.server 18765 --bind 127.0.0.1`). Mantener consola abierta mientras se prepara acceso. Si Python no está instalado, instalarlo desde fuente oficial. No usar file:// ni exponer servidor a la red.
- Computadora: abrir http://127.0.0.1:18765/ en un perfil nuevo de Chrome/Edge normal, nunca en perfil de trabajo con datos reales. Verificar que sea origen nuevo y almacenamiento vacío. Instalar PWA si navegador lo permite. No usar incógnito para comprobar persistencia/instalación.
- Android: opción aislada sin publicación: conectar teléfono por USB, Android SDK Platform-Tools en PC, habilitar temporalmente depuración USB en dispositivo propio, confirmar huella del ordenador, `adb devices`, `adb reverse tcp:18765 tcp:18765`. En Chrome Android abrir http://127.0.0.1:18765/ (si no funciona, probar http://localhost:18765/ y mantener el mismo origen durante todas las pruebas). Comprobar que es contexto seguro y service worker activo; esperar mensaje Recursos offline preparados. Menú Chrome > Instalar aplicación / Añadir a pantalla de inicio, según opciones disponibles. Si solo crea acceso directo, registrar esa limitación; no acreditar PWA standalone. ADB/USB son precondiciones por verificar; no asumir disponibilidad. No usar IP LAN por HTTP ni desactivar protecciones del navegador.
- Si Android no admite este método, detener prueba física y documentar motivo; alternativa servidor HTTPS privado con certificado confiable requeriría autorización específica. No publicar Pages ni abrir túneles.
- Desconectar USB para prueba offline solo después de verificar caché y control del SW. No borrar datos de sitios existentes. Al terminar `adb reverse --remove tcp:18765`, deshabilitar depuración USB y cerrar servidor; conservar únicamente evidencias ficticias y respaldos de prueba autorizados.
- En cada dispositivo usar credenciales ficticias diferentes y no incluirlas en capturas, logs ni informe. Sustituir valores institucionales precargados por datos ficticios antes de generar documentos. Crear 2 partidas de bautismo con nombres FICTICIO A y B, referencias distintas, imagen propia no personal (p. ej. PNG generado en Paint con la palabra PRUEBA), y un documento administrativo ficticio. Registrar conteos iniciales y resultados.

## B. Matriz de ejecución
Estado inicial histórico de TODOS los casos: PENDIENTE. Alcance vigente: Windows como plataforma principal; Android no ejecutado por decisión del titular, procedimiento móvil conservado como referencia opcional. Consultar resultados-dispositivos.md para estados actuales. Evidencia: capturas antes/después, cronómetro externo para tiempos, versión de navegador/SO, resumen observado. No fotografiar contraseñas o datos reales. No considerar una simulación de CI como prueba física.

| ID | Requisitos | Procedimiento | Resultado esperado |
|---|---|---|---|
| F01 | 051,052,057,061 | Crear archivo con contraseña ficticia de 12–128 caracteres, archivar A y B, adjuntar imagen, cerrar y reabrir. | Conteos y fotos intactos; desbloqueo requerido. En PC inspección DevTools solo metadatos/estructura, no secretos. |
| F02 | 062,063 | Bloquear y fallar tres veces; comprobar demora 1s; repetir después de espera para 2s/4s. Autenticar correctamente. | No elimina ni altera archivo; retraso progresivo local; registrar tiempos observados, no afirmar protección offline absoluta. |
| F03 | 065,069 | Crear, recuperar, ver foto, buscar, expedir y reimprimir con sesión válida; repetir offline tras F04. | Sin reauth en seis operaciones, confirma expedición/reimpresión, cuenta persistente; impresión física solo si se realiza. |
| F04 | 069 | Verificar recursos offline, desconectar red y USB (Android), cerrar y reabrir PWA, desbloquear y crear registro C. | Funciona offline; tras reabrir C persiste. Registrar modo instalado o navegador. |
| F05 | 066–069,073 | Cambiar tiempo 10→2 min: cancelar, clave incorrecta, clave correcta. Offline generar respaldo JSON y PDOC con autenticación vigente. | Cancelación/error sin cambio; correcto guarda preferencia y genera respaldos cifrados verificables. |
| F06 | 071,078 | Escribir borrador, pulsar bloquear, cancelar y comprobar texto; confirmar bloqueo; reabrir. | Cancelar conserva borrador; confirmar lo descarta; no reaparece tras desbloqueo; registros previos intactos. |
| F07 | 072,073,078 | Mantener aplicación visible sin interacción 10 min por defecto, luego 2 y 5 min tras cambio autorizado. Cronómetro externo. | Bloqueo al vencer tiempo; medir margen de temporización, comprobar antes de primer acceso. No confundir inactividad con segundo plano. |
| F08 | 074,075 | Con sesión válida, minimizar o cambiar a otra app 45s; regresar. Repetir 70s; regresar. Suspender pantalla/equipo 70s y reanudar. | Antes de límite no se bloquea salvo otra causa; después exige desbloqueo al regresar. Registrar si SO congela procesos, no exigir ejecución JS mientras suspendido. |
| F09 | 054,076,077 | Abrir foto, historial, vista previa, resultados de búsqueda y corrección en rondas separadas; bloquear en cada una. | No quedan vistas o contenido confidencial accesible tras bloqueo; volver a entrar exige contraseña. |
| F10 | 064,068,080 | Dos pestañas del mismo origen y perfil, desbloquear ambas. Bloquear una; observar otra. Repetir con pestaña en segundo plano y retorno. | Ambas se bloquean; borrador remoto descartado; si PWA/tabs no comparten perfil registrar y no acreditar. |
| F11 | 064,066–069,079 | Dos pestañas: editar archivo en A, intentar operación sensible desde B con estado obsoleto. En otra ronda cancelar corrección/anulación/exportación CSV. | No sobrescribe archivo nuevo; cancelación no crea exportación ni cambios. Autenticación correcta necesaria; revisar mensajes y conteos. |
| F12 | 066–069 | Corregir un registro, anular una expedición, cambiar configuración, exportar CSV; probar cancelación y contraseña errónea, luego correcta. Repetir offline en copia de prueba. | Solo contraseña correcta autoriza; historiales conservados, PDF/CSV claros se custodian externamente. |
| F13 | 066,079 | Crear respaldos JSON y PDOC; agregar C; verificar respaldo previo y restaurar tras confirmar respaldo preventivo. Repetir cancelando. | Restauración recupera contenido/fotos/configuración exacta; cancelación conserva C; desbloqueo exigido. |
| F14 | 066,080 | Cambiar contraseña maestra en archivo de prueba con respaldo preventivo independiente. | Antigua rechazada, nueva abre registros/fotos/historial; otras pestañas bloqueadas. Respaldo histórico sigue válido con su contraseña propia. |
| F15 | 066,079,080 | SOLO copia desechable: eliminar archivo; cancelar primero, luego confirmar escrito y respaldo externo. Reabrir y verificar respaldo fuera del origen. | Cancelación intacta; eliminación lógica completa y formulario de creación; respaldo externo conserva datos. No afirmar borrado físico. |
| F16 | 055,064,079 | SOLO copia desechable: iniciar respaldo/restauración, intentar bloquear durante operación y observar estado antes/después. No cortar energía deliberadamente. | Si aún no se confirmó transacción, debe abortar o invalidar; si ya se confirmó, conserva estado coherente. Marcar no reproducido si operación termina antes del bloqueo. |
| F17 | 051–055,079 | Capacidad: aumentar por lotes 10/50/100 registros ficticios y fotografías pequeñas, registrar tamaños, tiempos de desbloqueo, respaldo y restauración. No agotar almacenamiento del dispositivo; detener ante lentitud/aviso. | Conteos, fotos y respaldo correctos; registrar tiempo y tamaño real, no inferir capacidad máxima. |
| F18 | 058 | Inspeccionar consola DevTools en PC (y Android remoto solo si viable), reproducir error de acceso y operación cancelada; revisar mensajes. | Sin contraseñas, claves ni registros en diagnósticos observados. No capturar material privado. |
| F19 | 059,066 | Regeneración de recuperación V3. | NO EJECUTABLE en V2 activo. Bloqueante 066 permanece, prototipo experimental no sustituye integración. |

## C. Evidencia y clasificación
Completar plantilla resultados-dispositivos.md: por caso/dispositivo, PASS/FAIL/NO REPRODUCIDO/NO APLICA/PENDIENTE, hora, duración, paso observado, identificador de captura y detalle de incidencia. Adjuntar capturas de interfaz con datos ficticios y tiempos; no publicar respaldos ni credenciales. Si surge fallo, preservar estado, no repetir borrados en origen real, registrar caso y detener operaciones críticas. No marcar PASS solo porque se preparó el caso.

## D. Cierre
El protocolo no ejecuta pruebas automáticamente. Requiere acceso físico, navegador compatible y entorno aislado. CI264 es evidencia automatizada independiente. No se declara cierre de fase hasta revisar evidencias, resolver parciales y decidir explícitamente sobre 066. No publicar ni activar migración principal.

## E. Arranque asistido para Windows
El lanzador [preparar-pruebas.ps1](preparar-pruebas.ps1) prepara cuatro archivos exactos de la base congelada, verifica SHA-1 de blobs Git (control de correspondencia, no firma criptográfica), copia a carpeta temporal nueva y crea perfil de navegador separado. No descarga software ni activa V3. Para simplificar, descargar el ZIP de la rama rc1-m2-seguridad desde GitHub y extraerlo; los cuatro archivos deben coincidir exactamente con base c22bebe o el lanzador se niega a continuar. Desde PowerShell abierto en la raíz extraída:

```powershell
.\auditoria\m2\preparar-pruebas.ps1 -PrepareOnly
.\auditoria\m2\preparar-pruebas.ps1 -Browser Edge
```
Si la política de ejecución impide iniciar, revisar el archivo y usar la opción manual de A en lugar de desactivar controles de seguridad. Se necesita Python 3 local y Edge o Chrome. La primera orden verifica/copia sin iniciar servidor; la segunda crea una carpeta independiente y arranca servidor loopback. Mantener consola abierta, no usar datos reales y pulsar Enter al finalizar. Para Android conectar el dispositivo propio por USB con ADB instalado, ejecutar en otra consola `adb devices` y `adb reverse tcp:18765 tcp:18765`; acceder con Chrome Android a http://127.0.0.1:18765/; probar instalación y offline según A. Si falla, registrar evidencia y no abrir servidor públicamente. Retirar ADB reverse y desactivar depuración al terminar.

El workflow independiente rc1-m2-local-launcher.yml comprueba preparación y rechazo de archivo alterado en Windows CI; validación del nuevo candidato c22bebe aprobada en Windows 8 (47154502875); ejecución Windows 7 (47117773118) corresponde a 9b675c0; ejecución 6 corresponde a la base anterior. No prueba arranque interactivo, dispositivo físico ni instalación Android. Receipt PREPARED_NOT_TESTED no es evidencia PASS. El perfil nuevo PC no aísla por sí solo Android: confirmar que origen/puerto no se haya usado para datos reales y no borrar orígenes ajenos. Si ya se usó ese puerto, elegir otro con -Port y ajustar adb reverse/URL. No se publica nada.

### Validación Windows del lanzador
Ejecución 5 (47045974868), commit d6c7980, exitosa para la base anterior 9ba0935; la nueva base requiere repetir validación: extraer los cuatro blobs con git cat-file sin conversiones permitió coincidencia exacta con Git y comprobación PowerShell. Se verificó carpeta de preparación aislada, perfil vacío y rechazo de archivo alterado. No se ha validado el arranque interactivo ni ADB físico. Si el ZIP descargado no coincide, no omitir la verificación; alternativa con Git y Python en un clon aislado que contenga la base congelada, desde su raíz, extraer los cuatro archivos a una carpeta nueva usando bytes de git cat-file:

```powershell
$dest = Join-Path $env:TEMP ('ParroDoc-exact-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $dest | Out-Null
python -c "import pathlib,subprocess,sys; p=pathlib.Path(sys.argv[1]); names=('index.html','sw.js','manifest.webmanifest','icon.svg'); [(p/n).write_bytes(subprocess.check_output(['git','cat-file','blob','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:'+n])) for n in names]" $dest
.\auditoria\m2\preparar-pruebas.ps1 -Source $dest -Browser Edge
```
Si Python/Git o commit no disponibles, detener y registrar incidencia. No modificar recursos auditados. Este resultado acredita preparación automatizada, no instalación física.

### Evidencia histórica de preparación Windows del candidato anterior a690a64
Ejecución 6 del workflow de lanzador ([47046937795](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47046937795)) exitosa. Logs: cuatro blobs coinciden con el árbol Git, perfil aislado vacío, preparación correcta y rechazo de archivo alterado. No acredita arranque interactivo, instalación PWA ni dispositivos físicos. Esta evidencia histórica no acredita el nuevo candidato. Usar ZIP de la rama con lanzador actualizado y verificar hashes; el ZIP del commit base contiene los recursos correctos pero el lanzador anterior. No mezclar versiones. Las pruebas físicas siguen pendientes.

### Evidencia histórica Windows del candidato anterior 9b675c0
[Ejecución 7](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47117773118) exitosa: cuatro hashes exactos, carpeta aislada, perfil vacío y rechazo de archivo alterado. No acredita arranque interactivo ni instalación física. Resultado histórico, no usar esa base para la campaña vigente.

### Candidato vigente CI264
Base c22bebe; 353 pruebas aprobadas. Las evidencias Windows 6/7 corresponden a bases anteriores; Windows 8 valida el lanzador actualizado. No usar el lanzador antiguo contenido en el ZIP del commit congelado; usar el lanzador de la rama actualizado y los cuatro recursos exactos del candidato. Ninguna prueba física acreditada.

### Evidencia vigente Windows 8
[Ejecución 8](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47154502875) exitosa: index.html 9dcab42825ad59fa7fa519b482cb986fb1cffd48, sw.js 877d02af265a08be00c037a1c9096d33be94bc1b, manifest.webmanifest 1ccd9a9e9ea138071c3aeda76606fd41a6438ff1, icon.svg dc2784a2c0d850f92d5bdd69b926d15ecceb70cc. Cuatro blobs exactos, preparación aislada y rechazo de archivo alterado. No acredita arranque interactivo ni instalación física.

### Cambio de alcance autorizado — 2026-12-06
El titular decide cerrar campaña funcional Windows y excluir pruebas físicas Android obligatorias. Se conserva el protocolo móvil para eventual validación futura, no como requisito de C06. F17 aprobado funcionalmente según operador con documentación parcial e incidencias abiertas; F19 bloqueada. No declarar compatibilidad móvil ni sincronización automática de datos; antes de un eventual uso real en móvil se recomienda comprobar mínimamente con datos ficticios. No alterar criterios históricos ni promover requisitos sin revisión individual.
