# C06 / F17 — Windows 11 y Chrome (candidato congelado)
Estado: generador aprobado en Windows CI (ensayo headless de 10 partidas); no validado físicamente. Base c22bebe5f57dd716e31cfc1e964ee11e71a47faf. F16 pendiente de ratificación del operador. F17 no acredita capacidad máxima ni seguridad universal.

## 1. Preparación
Mantener el servidor Python existente en http://127.0.0.1:18765/, servido únicamente desde la carpeta site de los cuatro archivos congelados. No ejecutar el servidor desde la raíz del repositorio ni desde Descargas. El generador comprueba los cuatro blobs mediante HTTP y vuelve a comprobar el index entregado a Chrome. No modificar archivos funcionales ni omitir discrepancias. No utilizar F15 ni el perfil habitual.

Descargar f17-capacidad.py del [commit validado adfa7d3](https://github.com/pbrojsayes-sketch/Parrodoc/blob/adfa7d3194b262d05e8ea7eda2a978311b8533ef/auditoria/m2/f17-capacidad.py) (botón Download raw file), guardarlo en una nueva carpeta de trabajo externa a site y abrir PowerShell en ella. Requiere Playwright Python en entorno virtual local. Instalación de dependencia necesita internet; no es parte de la medición offline. No descargar otro navegador: se utiliza Chrome instalado.

```powershell
python -m venv .venv-f17
.\.venv-f17\Scripts\python.exe -m pip install playwright==1.52.0
.\.venv-f17\Scripts\python.exe .\f17-capacidad.py 10
```

Si ya existe F17-10-baseline.json de una ejecución anterior, no repetir el lote: conservarlo y comunicar el resultado. Escribir F17 al confirmar; usar contraseña maestra ficticia exclusiva y contraseña de respaldo ficticia distinta. Guardarlas personalmente; nunca enviarlas ni capturarlas. Al escribirlas PowerShell no muestra caracteres, es normal. El script crea/reutiliza únicamente %LOCALAPPDATA%\ParroDoc-Pruebas-F17 con marcador de identidad; el perfil Chrome está en perfil-chrome y los respaldos cifrados y reportes en evidencias. No borrar ese directorio. Antes de cada ejecución cerrar solo ventanas de ese perfil, no los demás Chrome. No abrir una segunda pestaña ni cambiar foco de la ventana automatizada durante el lote. Si el lanzador falla, conservar el entorno y el informe de error, no repetir a ciegas ni alterar los controles de seguridad.

## 2. Lotes
Se archiva mediante botones/formularios normales (no escritura directa en almacenamiento ni alteración del candidato) una fotografía PNG sintética de 320 x 240 por partida. Se generan 10, luego 40 más, luego 50 más. Los valores tomo/folio/número son únicamente referencias ficticias del libro, NO correlativos funcionales nuevos. Sustituye la institución por valores ficticios antes de archivar. Registra tiempo de generación, desbloqueo, tres búsquedas por nombre (resultado UI, no tiempo de todas las miniaturas), tiempos de generación/guardado y verificación de JSON/PDOC, tamaños exactos, hashes de archivos, estimación de cuota/uso y reporte de integridad. Una lectura auxiliar de la aplicación calcula SHA-256 de filas, fotos y configuración en memoria y devuelve solamente resumen y hash; no se vuelcan registros, claves o imágenes. La estimación de almacenamiento del navegador no representa espacio físico exacto. Se detiene ante conteos inesperados, diálogo no previsto, discrepancia de candidato, aviso de cuota o fallo observado. Detener manualmente ante lentitud anormal. El archivo F17-10-baseline.json se crea solo si terminó la generación y verificaciones, no implica PASS de restauración. El ensayo [F17 CI1](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47366068490) aprobó compilación, 100 PNG distintas, guardas y el recorrido de generación de 10 partidas/10 fotos, búsqueda, bloqueo/desbloqueo, generación/verificación JSON/PDOC y diagnóstico en Windows CI headless. No ejecutó restauración, lotes 50/100 ni Chrome interactivo en el equipo físico.

## 3. Restauración de cada formato (manual, para preservar confirmaciones)
Para cada nivel N (10, 50, 100), abrir exclusivamente el perfil F17:
```powershell
.\.venv-f17\Scripts\python.exe .\f17-capacidad.py --open
```
Desbloquear con la contraseña maestra de F17. Crear una partida adicional ficticia de bautismo, nombre F17 SENTINELA JSON (o F17 SENTINELA PDOC), tomo 99, folio y número 1 (o 2 para PDOC), transcripción PRUEBA SIN VALIDEZ. No adjuntar foto. Comprobar que existe y que hay N+1 partidas. En Configuración y respaldos seleccionar el archivo F17-N-...json (o .pdoc) indicado en baseline; usar su contraseña de respaldo y pulsar Verificar respaldo. Debe informar N partidas. Pulsar Restaurar respaldo; autorizar con la contraseña maestra y crear contraseña ficticia para el respaldo preventivo. Confirmar solo tras verificar que la descarga preventiva se conserva fuera de site; si no se descargó, cancelar. Medir desde la confirmación final hasta bloqueo/pantalla de acceso, y anotar tiempo. Desbloquear y confirmar N partidas, ausencia de sentinela y fotos. Cerrar Chrome F17 solamente. Ejecutar:
```powershell
.\.venv-f17\Scripts\python.exe .\f17-capacidad.py 10 --verify json
```
Escribir RESTORED solo si realmente se realizó la restauración y se conservó el preventivo; registrar segundos observados o dejar vacío si no se midieron (medición pendiente). Se compara digest completo con baseline y se conserva reporte separado. Reabrir con --open y repetir desde la creación de sentinela PDOC para ese mismo nivel, seleccionando .pdoc. Luego:
```powershell
.\.venv-f17\Scripts\python.exe .\f17-capacidad.py 10 --verify pdoc
```
Solo cuando ambos hashes/recuentos coincidan y el operador confirme la restauración, avanzar con 50 y después 100, usando comandos equivalentes y sustituyendo 10 por el nivel actual. El script exige evidencia de las dos restauraciones del nivel anterior y comprueba el contenido acumulado. Conservar los respaldos originales y preventivos; no enviarlos ni subirlos a GitHub.

## 4. Evidencia y criterio
Compartir únicamente los reportes baseline/verify de evidencias (sin claves), tiempos y capturas ficticias si procede. Por cada nivel registrar: conteos, foto por partida, búsquedas, tiempos y tamaños, verificación de ambos formatos, restauración real y desaparición de sentinelas, digest coincidente, informe de almacenamiento y cualquier incidencia. Un reporte con fallo, duración sin medir o falta de confirmación conserva el caso pendiente/parcial. No se declara F17 PASS hasta revisar los tres niveles. El perfil habitual y F15 quedan intactos; si hubo algún incidente, indicarlo. No agotar la cuota ni probar datos reales. No activar V3, migración principal, correlativos, fusión ni despliegue.
