# R02 — Frontera de sesión, integridad y recuperación

## R02.1 — Revocación inmediata durante bloqueo pendiente (28 de diciembre de 2026)

Origen: R01 cerrada con 481/481; padre exacto `88b95095546b6cc4ae55de2509f8f7901ea33ebd`. Candidato congelado `c22bebe5f57dd716e31cfc1e964ee11e71a47faf`, rama de auditoría `090f82e0bc9f0149625e0ab2a6278cde6684da81` y main no son destinos de esta intervención. Alcance de riesgo: 139 (P0); avance acotado, no resolución integral aún. Los riesgos 178, 120, 107, 118 y 119 siguen abiertos; no se toca el protocolo persistente, marcador ni migración.

### Defecto reproducido antes
P6.5.2 y P7.2.3: una corrección auténtica pausada en derivación de clave y una solicitud de bloqueo dejan pendingLock=true y form oculto. Aunque m2SessionCheck denegaba, filtros conservaban valores, archiveRead y adminIndex devolvían información y eventos sintéticos podían repoblar resultados ocultos. Exportaciones y escritura eran denegadas; limpieza final e inventario intactos. No se afirma acceso visible sin sesión previa.

### Cambio revisado
- archiveRead deniega pendingLock; filtros, índices, filas vivas, consulta histórica, paneles y sus renderizadores no consultan datos durante revocación. histFresh comprueba además identidad de clave y época tras lectura asíncrona.
- Limpieza inmediata de consultas/filtros, totales, resultados, ficha, historial e informes, incluidos nombres derivados en opciones de archivo documental. Se conserva la clave temporal sólo mientras termina operación crítica, sin otorgar nueva consulta; bloqueo final elimina referencias según el mecanismo existente. No se garantiza borrado físico de memoria JavaScript.
- No se modifica criptografía, escrituras, almacenamiento, recuperación, formato, migración, impresión ni numeración. Se mantiene la separación entre lectores vivos y validación de filas explícitas independientes. El riesgo transversal requiere pruebas posteriores de rutas no cubiertas, carreras y dos pestañas; no se declara mitigado completamente.

### Evidencia y aceptación
- index.html: blob R01 9dcab42825ad59fa7fa519b482cb986fb1cffd48 → 983d21c12e5d06598a68fb70d21881003afe75c1.
- seguridad.spec.cjs: blob R01 b286e1379780aa799fcf7f762b69423ac365a58e → b372ad84950051a858355c5712630f8985cf32d9. Se mantienen los 269 casos; dos casos históricamente de caracterización cambian para exigir revocación. P65 reintroduce consulta ficticia después de limpiar filtros, comprueba lectores/DOM y frescura, conserva inventario y reapertura exacta. P72 reintroduce filtro ficticio, exige índice y resultado denegados, preserva pruebas CSV/PDF sin descargas, inventario y reapertura intactos. Adaptación CSSOM anterior conservada. Originales disponibles por SHA y en rama de auditoría.
- Verificación estructural local: sintaxis JavaScript de página y spec válida; blobs creados y relectura exacta. No se sustituye ejecución real de navegador por esta revisión.
- Workflow nuevo R02.1: revisa árbol R01 exacto y cambios permitidos, lock, entorno fijado, sonda CSSOM/PDF, lógica 68, formularios 144, dos casos focalizados primero, y después los 269 casos completos (481 únicos); revalida árbol incluso si falla. Pendiente del resultado remoto; si falla se detiene y se analiza evidencia, no se relajan aserciones.
- Matriz histórica 148 V / 87 P / 15 B permanece idéntica. Sin datos reales, migración principal, correlativos, fusión ni publicación.

Próximo paso condicionado: verificar R02.1 en verde y contrastar los resultados de los dos casos y conservación; después, abordar R02.2 (marcador/recuperación; riesgo 178) con arquitectura y pruebas separadas, sin migración real.

### R02.1 — Corrección del selector de pruebas (intento 2)

- [Run #1](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52347955264), job 161907891800, commit `dc32395667fd27fbab9c97a563509a989328924d`: falló en etapa 9 con `Error: No tests found.` El filtro --grep contenía dos barras inversas literales por cada punto dentro de comillas simples del shell; no encontró los títulos reales. El servidor arrancó después del primer intento de curl; el control de disponibilidad posterior fue superado. No se llegó a ejecutar P65/P72 ni la regresión de navegador completa. Las 68 pruebas de lógica, 144 de formularios, instalación, sonda PDF y controles de preservación antes/después sí terminaron satisfactoriamente; 99 rutas de R01 exactas y dos blobs funcionales/pruebas revisados.
- Cambio estrictamente de infraestructura: sustituir la expresión del filtro por `P6[.]5[.]2 R02[.]1|P7[.]2[.]3 R02[.]1` (puntos literales mediante clase de caracteres), comprobar la lista de descubrimiento de ambos títulos antes de ejecutarlos y conservar la misma regresión completa, sin permitir selección vacía. Contrastada la expresión con las declaraciones de prueba del blob exacto: coincidencias únicamente P6.5.2 R02.1 y P7.2.3 R02.1. El validador conserva todas las comprobaciones de R01 y exige que este intento sea hijo directo del #1 y que todas sus rutas, salvo workflow, validador e informe, coincidan byte por byte. Sin modificaciones en index.html, especificaciones, dependencias o candidato congelado. Sigue pendiente la validación en navegador y no se declara cerrada R02.1.

- Control complementario local: Playwright 1.62.1 en un fixture sintético de tres títulos enumeró exactamente los dos casos esperados y excluyó un tercero; la versión fijada 1.66.1 será la que ejecute y valide la selección real en CI. No se considera prueba de comportamiento de la aplicación.
