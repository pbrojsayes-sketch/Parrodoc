# C08 — Dictamen de cierre condicionado de RC1 M2 fase 3
Fecha 2026-12-06. Titular autoriza traslado V3/066 a fase 4, regresión final y cierre condicionado. Candidato funcional: c22bebe5f57dd716e31cfc1e964ee11e71a47faf. Rama rc1-m2-seguridad. No autoriza producción ni cierre integral de M2.

## 1. Regresión e integridad
[CI335](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47712272517), commit 65c3496cdb7d8ad5fa42fe758afc84b4c5181123, job 146280482437, logs directos: 68 auditoría, 144 formularios, 141 Playwright (1.8 min), total 353/353; CI331–334 también exitosas. CI264 anterior sobre candidato congelado, mismo código funcional y misma suite funcional. Comparación contra c22bebe realizada durante C08: solo rutas de documentación, herramientas externas F17/lanzador y workflows auxiliares; no cambios en cuatro recursos activos, suite de 353 pruebas ni workflow rc1-audit.yml. Los commits posteriores de cierre son documentales y disparan comprobaciones adicionales; no acreditar ejecuciones todavía pendientes. Ensayo F17 CI1 separado no se suma a 353.
Blobs Git del candidato: index.html 9dcab42825ad59fa7fa519b482cb986fb1cffd48; sw.js 877d02af265a08be00c037a1c9096d33be94bc1b; manifest.webmanifest 1ccd9a9e9ea138071c3aeda76606fd41a6438ff1; icon.svg dc2784a2c0d850f92d5bdd69b926d15ecceb70cc. No alterar archivos funcionales ni introducir correlativos.

## 2. Intervenciones y alcance físico
C01–C05 concluidas en alcance automatizado definido; C06 concluida funcionalmente según decisión del titular: 17 PASS y F17 PASS funcional/documentación parcial entre 18 ejecutables Windows. F19 bloqueada. Android no ejecutado, fuera del alcance obligatorio, no acreditado para emergencia. C07 concluida por decisión de aplazamiento, no por cumplimiento de 066. C08 revisión y regresión del candidato intacto.
F17: baseline 10/50 y verify 10 cotejados; cuatro respaldos 10/50 cotejados por tamaño/hash. Cinco informes no localizados (baseline 100, verify JSON/PDOC 50 y 100), discrepancia con guardas de progresión no resuelta. 100 partidas/fotos, seis restauraciones y tiempos finales 2 s por formato declarados por operador; no presentar como mediciones independientes. JSON 10 estimado; 50 tiempos no recuperados. 23 residuos fotográficos a 50, persistencia no concedida. No borrar datos ni fabricar informes. Incidencia de acceso al archivo inicial Edge sin causa confirmada; continuación Chrome desde respaldo, no recuperación de origen Edge. No certificación de capacidad máxima, borrado físico o compatibilidad universal.

## 3. Dictamen individual
Fuente principal [matriz 051–080](matriz-consolidada-051-080.md), revisión ede1eb7. 20 V (verificados en alcance probado/documental), 9 P, 1 B. Se promueven 058,074,075,076,077,080 por evidencia específica F18/F08/F09/F10/F14/F16 y CI; se preservan los 14 V anteriores.
V: 051,052,057–063,065,070–078,080. P: 053,054,055,056,064,067,068,069,079. B: 066. No interpretar como porcentaje de seguridad absoluta.

## 4. Traslado obligatorio y seguimiento
| Pendiente | Destino y criterio para resolver |
|---|---|
| 066 B; 069 P; F19 bloqueada | Fase 4 (081–100): recuperación V3 opcional, autenticación adicional para regeneración/desactivación, vínculo acción/objeto, cancelación/caducidad/revocación, recuperación y nueva contraseña offline; nueva prueba F19 cuando integrada. |
| 053–054 P | Revisar referencias de claves y buffers en rutas nuevas y ocupadas; no prometer borrado físico de memoria JS. |
| 055–056 P | Guardas de generación y sesión, reentrada, revocación y carreras de tareas en futuras rutas. |
| 064 P | Concurrencia incompatible y compare-and-swap, bloqueo entre pestañas y transacciones de credenciales. |
| 067–068 P | Autorización de uso único en todas rutas nuevas y residuales, caducidad, cancelación y revocación. |
| 079 P | Interrupciones controladas, estado coherente pre/post commit, capacidad y revisión de residuos F17 sin destrucción. |
| F17 / Edge / persistencia | Seguimiento documental y técnico; no repetir campaña por defecto. Resolver incidencias de almacenamiento antes de declarar capacidad o seguridad integral. |
La fase 4 deberá preservar compatibilidad V1/V2 y respaldos externos, preparar candidato separado y migración experimental reversible con respaldo preventivo verificado, sin activar migración principal; repetir regresión y pruebas Windows afectadas tras cambios. Recuperación actual V2 no ofrece secreto independiente. Respaldos antiguos no quedan revocados por regeneración futura. Sin credencial válida ni respaldo accesible, acceso no recuperable. No asumir sincronización automática con móvil.

## 5. Dictamen
CI335 verifica el candidato funcional y suite sin cambios; cierre condicionado de fase 3 aprobado por titular. No se resuelve 066 por aplazamiento ni se cierran parciales por aceptación de alcance. No fusión con main, publicación, migración principal, V3 activa, correlativos ni uso de datos reales. Fase 4 queda como próximo trabajo, sin iniciar implementación funcional en C08. Revisar nuevas ejecuciones documentales si presentan fallos; no afirmar que corrieron antes de completarse.
