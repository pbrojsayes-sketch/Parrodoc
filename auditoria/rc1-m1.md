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

## Segunda fase
Commit 9bb09641d865e2cb85b710ba3fbf835e6cd5d5fe. Se añadió marcador de revisión fotográfica transaccional, comprobación de instantánea en respaldos y restauración, esquema explícito de metadatos .pdoc, rechazo de bloques vacíos, validación de expediciones antes de guardar y compatibilidad de puntero fotográfico v1. El marcador solo detecta cambios realizados por código actualizado; pestañas antiguas deben cerrarse antes de operar. Configuración localStorage e IndexedDB siguen sin transacción conjunta.

Pruebas aisladas ejecutadas: 24/24 (4 fechas, 2 punteros fotográficos, 8 reimpresiones, 10 anulaciones). Sintaxis y referencias DOM verificadas. No se ejecutó navegador ni IndexedDB real. Las 250 comprobaciones no están certificadas. Main no modificada. No publicar aún.
