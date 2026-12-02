# RC1 M1 — Auditoría preliminar

Base: Beta 2 M6, blob index 115a652fbf04b693efffae0db14ce770572dd388. Rama independiente; main intacta.

## Resultados
- JavaScript inline y service worker: compilación sintáctica satisfactoria.
- 340 IDs HTML, sin duplicados ni referencias literales $('id') ausentes.
- 207 declaraciones de funciones en la base.
- Corrección de consultas tardías de reimpresiones mediante época y comprobación de sesión/vista.
- Búsqueda integral: nombres vigentes y anteriores en correcciones; observaciones y motivo libre de reimpresión.
- Versión y caché RC1 M1 en rama.

## Pendientes
- Auditoría completa HTML/CSS, eventos, formularios y arquitectura: no certificada.
- Riesgo de consistencia de respaldo fotográfico concurrente: blockEncode comprueba vaultRaw, pero photoWrite puede cambiar imágenes sin modificarlo. Revisar en integridad y respaldos antes de datos reales.
- blockRead usa Object.assign para metadatos: restringir esquema y validar límites.
- Revisar validación histórica, seguridad y memoria; pruebas reales de navegador, PWA, impresión, restauración, concurrencia y rendimiento pendientes.
- No se han ejecutado las 250 comprobaciones ni pruebas de regresión completas. No publicar hasta completar las verificaciones requeridas. No se añaden correlativos.
