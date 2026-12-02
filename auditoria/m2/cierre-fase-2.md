# Matriz individual 021–050 — propuesta de cierre condicionado

Fuente literal: matriz-250.md. CI98 268/269; corrección 616af6d pendiente. 22 verificadas en alcance probado, 8 parciales. No aprobación ni cierre efectivo. Los estados no certifican producción V3.

| Nº | Requisito literal | Estado | Evidencia y destino |
|---|---|---|---|
| 021 | Establecer una longitud mínima de 12 caracteres para contraseñas nuevas. | Verificado en alcance probado | CI98 límites 11/12 |
| 022 | Admitir contraseñas de hasta 128 caracteres. | Verificado en alcance probado | CI98 límites 128/129 |
| 023 | Permitir mayúsculas, minúsculas, números y símbolos sin imponer combinaciones arbitrarias. | Verificado en alcance probado | CI98 composición libre |
| 024 | Admitir espacios, tildes, ñ y caracteres Unicode. | Verificado en alcance probado | CI98 Unicode exacto |
| 025 | Impedir contraseñas vacías o inferiores a la longitud mínima establecida. | Verificado en alcance probado | CI98 vacío y corto |
| 026 | Incorporar un indicador orientativo de fortaleza. | Verificado en alcance probado | CI98 heurística |
| 027 | Solicitar confirmación al establecer una contraseña nueva. | Verificado en alcance probado | CI98 confirmación |
| 028 | Incorporar controles para mostrar y ocultar temporalmente la contraseña. | Verificado en alcance probado | CI98 visibilidad |
| 029 | Impedir truncamientos, transformaciones silenciosas y almacenamiento en texto plano. | Verificado en alcance probado | CI98 persistencia, NFC/NFD, inspección raw/local/session; repetir en cambio y recuperación |
| 030 | Mantener el acceso a archivos anteriores con contraseñas válidas, ofreciendo su actualización segura. | Parcial | Acceso legado sintético; actualización segura pendiente fase 4 |
| 031 | Auditar la implementación existente de PBKDF2. | Verificado en alcance probado | Inspección derive y CI98 |
| 032 | Verificar el algoritmo hash utilizado en la derivación. | Verificado en alcance probado | SHA256 inspección derive |
| 033 | Evaluar el número de iteraciones criptográficas. | Verificado en alcance probado | 600000 iteraciones; mediciones CI |
| 034 | Medir el tiempo de derivación en dispositivos móviles y computadoras. | Parcial | Mediciones físicas móvil y PC pendientes |
| 035 | Generar sales mediante un generador criptográficamente seguro. | Verificado en alcance probado | Inventario completo de llamadas activas: getRandomValues 16 bytes; V3 wrap igual |
| 036 | Garantizar sales independientes para los contextos criptográficos correspondientes. | Parcial | Sales nuevas para respaldos y envoltura; revisar separación y recuperación fases 3/4/7 |
| 037 | Verificar la longitud de las claves derivadas. | Verificado en alcance probado | AES256 CI98 |
| 038 | Evaluar la resistencia frente a ataques de diccionario y fuerza bruta offline. | Verificado en alcance probado | Modelo de amenazas offline; sin garantía contra diccionario |
| 039 | Mantener compatibilidad con los parámetros criptográficos anteriores. | Parcial | V1/V2 sintéticos CI98; respaldos históricos fase 7 |
| 040 | Implementar un mecanismo seguro y versionado de actualización de parámetros. | Parcial | V3 prototipo; actualización activa pendiente fases 3/4/5 |
| 041 | Auditar la implementación de AES-GCM mediante Web Crypto API. | Verificado en alcance probado | Web Crypto AES-GCM inspección y CI98 |
| 042 | Verificar el uso de claves de 256 bits en el formato objetivo. | Verificado en alcance probado | 256 bits V3 y legado CI98 |
| 043 | Generar vectores de inicialización criptográficamente seguros. | Verificado en alcance probado | Inventario cinco llamadas activas y dos por variante V3: getRandomValues 12 bytes |
| 044 | Impedir la reutilización de vectores de inicialización con una misma clave. | Parcial | Rotación experimental CI98; presupuesto global, rollback y unicidad pendientes fase 3 |
| 045 | Verificar las etiquetas de autenticación criptográfica. | Verificado en alcance probado | Etiqueta 128 V3; alteración CI98 |
| 046 | Autenticar los metadatos críticos mediante datos adicionales autenticados cuando corresponda. | Verificado en alcance probado | AAD manipulado CI98; revisar metadatos nuevos en integración |
| 047 | Rechazar archivos cifrados alterados o incompletos. | Verificado en alcance probado | Truncamiento y manipulación CI98 |
| 048 | Rechazar operaciones de descifrado con claves incorrectas. | Verificado en alcance probado | Clave incorrecta CI98 |
| 049 | Evaluar e implementar, si resulta viable, una clave de datos independiente protegida por la contraseña maestra. | Parcial | Raíz independiente/HKDF interoperable CI98; integración activa fase 3/4 |
| 050 | Impedir que un fallo criptográfico sobrescriba o destruya el archivo válido. | Parcial | Aborto y concurrencia simples CI98; sustitución cifrada falla, corrección 616af6d pendiente; cuota y migración integral fases 5/7 |

## Condiciones
Regresión completa verde sobre commit final; aprobación explícita del usuario antes de fase 3. Pendientes 030,034,036,039,040,044,049,050 conservan estado parcial y se reevalúan en fases indicadas; 034 requiere equipos físicos. No migración activa ni datos reales. Repetir 029,035,043 y demás controles al integrar nuevas rutas. No se afirma unicidad absoluta ni protección contra rollback. No cierre definitivo del módulo hasta verificar requisitos pendientes.

## Validación final de regresión
Ejecuciones 100 (46916936375), 101 (46916999093), 102 (46917010415): success; logs 68 auditoría + 144 formularios + 57 Playwright = 269/269 cada una. CI102 37.3 s Playwright. Corrección 616af6d confirmada: sustitución cifrada V3 entre pestañas aprobada. Requisito 050 sigue parcial: prueba experimental no equivale a migración productiva, cuota física ni corte eléctrico. Se mantienen 22 verificadas y 8 parciales. Condición de regresión satisfecha en 7cb4170; este cambio documental no altera código ni pruebas. Cierre condicionado pendiente de aprobación explícita; fase 3 no iniciada.

## Aprobación expresa — 2 de diciembre de 2026
El usuario aprueba el cierre condicionado con 269 pruebas aprobadas, 22 comprobaciones verificadas y ocho parciales trasladadas, y autoriza comenzar fase 3 (051–080). Se formaliza el cierre condicionado, sin certificar los pendientes ni activar migración principal. Sin correlativos, fusión con main ni publicación.
