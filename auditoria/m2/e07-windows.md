# RC1 M2 Fase 5 — E07: campaña física Windows
Equipo del operador: Windows + Chrome, Python 3. No usar el perfil habitual. Acreditación por operador, no por inferencia de CI.

## Candidato y límites
- Corte de código experimental a verificar: 5822e49b06944eb75a6b5f989a4c815871c36b5d. Los recursos E05 son los congelados en 38979b566b0098af346603c37979ed01e2ece8ba. E06 usa tres módulos de laboratorio congelados; no se integra E05 con E06 ni con V2.
- Descargar un ZIP del corte que incluya este protocolo y el asistente E07 desde la rama de seguridad (el informe principal identifica su commit); extraer en una carpeta nueva bajo Pruebas, sin sobrescribir D07 ni otra copia. No ejecutar desde System32.
- En el Explorador, abrir la carpeta extraída y entrar en auditoria/m2. En la barra de dirección escribir powershell y pulsar Enter (no hace falta administrador). Ejecutar con Python local, en esa carpeta. No usar servidor genérico ni abrir index.html.
- Perfil exclusivo: `%LOCALAPPDATA%\ParroDoc-Pruebas-E05\perfil-chrome`; origen `http://127.0.0.1:18768/e05/`. No reutilizar D07 ni un perfil de Chrome habitual. Si el launcher advierte marcador incorrecto, perfil no válido, recurso alterado, puerto ocupado o falta de Chrome, detener y comunicar el mensaje; no borrar, mover ni modificar carpeta de usuario o puerto para intentar resolverlo.
- Solo archivo sintético E05 y credenciales de prueba. No guardar credenciales reales, no enviar contraseñas, clave de recuperación, archivos de respaldo o capturas donde aparezcan secretos. Si la aplicación muestra el archivo habitual, detener. Si se detecta ensayo anterior en E05, detener y confirmar con el operador; no eliminarlo.
- Guardar contraseñas de prueba de manera local y separada. P0 (maestra inicial), P1/P2/P3 (nuevas distintas entre sí), B (contraseña de respaldo independiente); R0/R1 son claves generadas por interfaz, nunca publicarlas. Cada contraseña tiene 12–128 caracteres. No guardar credenciales en el navegador. No usar palabras/credenciales reales. El checklist registra resultados, no el valor de las claves.
- Si el cuadro físico de selección de archivo oculta la página y provoca bloqueo, registrar la incidencia; no desactivar la protección. Volver a autenticar y preparar de nuevo una única vez, sin modificar núcleo. No declarar fallo como éxito.
- Correspondencia con campaña previa D07: E07-W01…W09 son comprobaciones nuevas de E05/E06, no W01…W08 de D07. No certifican diez rutas funcionales reales ni levantan F19.

## E07-W01 — Identidad y lanzamiento
1. En PowerShell desde auditoria/m2 ejecutar `python --version`; luego `(Get-FileHash .\lanzador-e05.py -Algorithm SHA256).Hash`; comparar (sin diferencia entre mayúsculas/minúsculas) con `29343921ac487f6cb07a13e79836605f5be98bbdd55903d0c03e9d479a54f760`.
2. Ejecutar `python .\lanzador-e05.py --verify`. Debe indicar “E05: cuatro recursos verificados. No se abrió navegador ni perfil.”
3. Ejecutar `python .\lanzador-e05.py`. Debe abrir Chrome separado y consola con la dirección local y la ruta del perfil de ensayo. Mantener consola abierta. Verificar que la página indica PARRODOC / E05, Laboratorio de seguridad, solamente datos ficticios.
4. Antes de iniciar, opcionalmente abrir chrome://version en otra pestaña de esa misma ventana para confirmar que la ruta del perfil pertenece al directorio de pruebas, luego cerrarla sin enviar la ruta completa ni información personal. Confirmar que no se abre la aplicación habitual.
5. Pulsar Iniciar laboratorio. Resultado esperado si no existe ensayo E05 previo: Sin archivo ficticio / Crear conjunto ficticio. Si existe, detener, informar y conservarlo. No crear ni modificar el archivo hasta W02.
Evidencia: versión Python, huella conforme, verificación de 4 recursos, origen/perfil de prueba, pantalla esperada. Foto/screenshot sin credenciales, nunca de otras ventanas.

## E07-W02 — Creación y acceso
1. Crear con P0 y confirmación, volver a Acceso e iniciar con P0. Confirmar Desbloqueado, INSTITUCION_FICTICIA_E05_A, 6 dominios ficticios verificados y recuperación Desactivada.
2. Pulsar Bloquear / cancelar; comprobar que resumen desaparece. Probar una contraseña ficticia distinta; comprobar rechazo sin revelar resumen. Esperar unos segundos, desbloquear con P0.
3. Cerrar la ventana de ensayo, detener servidor con Ctrl+C, volver a ejecutar launcher y pulsar Iniciar laboratorio. Debe existir el archivo bloqueado y aceptar P0; no repetir creación. Confirmar mismo resumen.

## E07-W03 — Cancelación y archivo equivocado
1. Desbloqueado con P0, Operaciones sensibles → Generar clave de recuperación; credencial P0, respaldo B y confirmación B; Preparar operación. Descargar respaldo ficticio. Cancelar operación antes de reseleccionar; comprobar bloqueo, sin cambios tras desbloqueo.
2. Preparar de nuevo igual. Descargar segunda copia; seleccionar deliberadamente la primera copia ficticia (de la operación cancelada). Debe rechazar copia distinta sin autorizar el cambio; comprobar recuperación Desactivada y resumen intacto tras desbloqueo si está bloqueado.
3. Preparar y descargar otra copia, seleccionar exactamente esa última. Al aparecer Confirmar operación y clave, no confirmarla; Cancelar. Comprobar que desaparece la clave y recuperación sigue Desactivada. No copiar la clave cancelada.

## E07-W04 — Alta de recuperación y custodia
1. Desbloquear P0; repetir Generar clave de recuperación, P0 y B/B, descargar y seleccionar exactamente ese archivo.
2. Verificar que aparece clave ficticia y Confirmar operación está deshabilitado antes de marcar custodia. Guardar R0 de forma local durante los 60 s disponibles, marcar custodia y confirmar. No enviar captura de la clave.
3. Confirmar que desaparece clave/resumen y vuelve a bloqueo. Desbloquear P0, recuperación Activada, mismo resumen.

## E07-W05 — Recuperación desde bloqueo
1. Bloquear. En Operaciones sensibles elegir Recuperar acceso desde bloqueo; R0, P1/P1 y B/B. Preparar, descargar, seleccionar la última copia; confirmar.
2. Comprobar bloqueo posterior, rechazo de P0, esperando antes de reintentar; aceptar P1. Resumen intacto, recuperación Activada. R0 no se regenera durante reset.

## E07-W06 — Renovación de recuperación y revocación
1. Con P1, Regenerar clave de recuperación, P1, B/B; descargar/reseleccionar; guardar R1 localmente, verificar que no coincide con R0, marcar custodia y confirmar. Desbloquear P1, recuperación Activada.
2. Bloquear e intentar Recuperar acceso desde bloqueo con R0 y P2/P2, B/B; debe rechazar antes de confirmación. Esperar unos segundos y volver a intentar con R1; descargar/reseleccionar y confirmar.
3. Debe rechazar P1 y aceptar P2, manteniendo el resumen y recuperación Activada. Si no se puede probar R1, registrar pendiente; no aprobar por inferencia.

## E07-W07 — Desactivar recuperación y cambiar contraseña
1. Con P2, Desactivar recuperación, P2 y B/B; descargar/reseleccionar, confirmar; desbloquear P2. Recuperación Desactivada.
2. Bloquear; intentar recuperación con R1, nueva P3/P3 y B/B; debe rechazar. Desbloquear P2 después de espera.
3. Cambiar contraseña maestra, P2, P3/P3, B/B; descargar/reseleccionar, confirmar; rechazar P2 y aceptar P3 (tras espera), con seis dominios, recuperación Desactivada y mismo resumen.

## E07-W08 — Caducidad real y bloqueo
1. Desbloquear P3, iniciar Generar clave de recuperación y verificar copia. No confirmar custodia; dejar transcurrir más de 60 s con la página visible, sin interacción. Debe desaparecer la clave, cancelarse el grant y bloquearse. Desbloquear P3; recuperación Desactivada.
2. Con página visible y sin interacción, esperar más de 2 minutos: estado Bloqueado; resumen/secretos ausentes. Desbloquear P3. Cambiar a otra pestaña de la ventana de ensayo y volver: debe estar bloqueado. No capturar una clave visible.
3. Cerrar/reabrir ensayo; estado persiste, P3 desbloquea; resumen y recuperación sin cambios. Si procede, prueba sin acceso a Internet con servidor local ya cargado (solo si puede desconectar y reconectar sin afectar otros trabajos; de lo contrario pendiente): bloqueo/desbloqueo aún funcionan. No certificar arranque sin servidor.
4. Ratificación del operador: no se ingresaron datos reales ni se abrió/modificó voluntariamente el perfil habitual. No se inspecciona el perfil habitual, por lo que no se afirma verificación forense de su integridad.

## E07-W09 — Capacidad E06 en Node/Windows (separada)
Desde auditoria/m2, ejecutar `node --version`. Se requiere Node 22.13 o superior con node:sqlite. Si no está disponible, comunicarlo y marcar pendiente; no instalar nada automáticamente. Antes de ejecutar, comprobar `(Get-FileHash .\verificar-e07-capacidad.cjs -Algorithm SHA256).Hash` = `57402306cd3b861f40d9e5284db7b74f52df316b9392b4543cc62d32fad1fce5`. Ejecutar `node .\verificar-e07-capacidad.cjs --verify` (coteja tres módulos congelados, sin escribir estado). Después `node .\verificar-e07-capacidad.cjs --ficticio`. No requiere contraseña personal, conexión externa, archivos descargados ni navegador; usa credenciales/fixtures internos y SQLite en directorios temporales nuevos de ensayo. No borra archivos. Resultado esperado 7/7, plataforma win32 y versión Node. Registrar únicamente líneas E07-CAP, tamaños/tiempos y si hubo fallo; no recopilar rutas privadas. El generador Node es sintético compatible, no el generador auténtico de V2 que ya probó CI. No mide visualización de imágenes, RAM, cortes de energía, cuotas físicas ni bases reales.

## Registro y criterios
Por cada W: resultado Satisfactoria / Incidencia / Pendiente, observación concreta y evidencia no sensible, fecha local, Windows/Chrome/Python/Node según proceda. Satisfactoria solo si se cumplen todos los puntos obligatorios. El punto offline opcional se registra separado. Cuando hay incidencia, no seguir con operaciones dependientes sin resolver. No dar por acreditado un punto solo por CI.
E07 se cierra únicamente tras cotejo de la regresión y ratificación del operador de la campaña pertinente. E08 conserva condición experimental y bloqueos. Ni E07 ni E08 activan V3 real, migración, integraciones ni correlativos, ni autorizan publicar/fusionar ramas.
