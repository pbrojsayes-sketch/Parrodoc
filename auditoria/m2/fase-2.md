| 48 | Verificado en alcance probado | CI 77: Web Crypto aprobado; código PBKDF2 600000/AES256 y rechazo de alteraciones según caso; ver seguridad.spec.cjs |
Base regresión 70 y 71 aprobada. Commit 4476296: validación de nuevas contraseñas 12–128 puntos de código Unicode, confirmación exacta, indicador orientativo de longitud (no estimador de entropía), mostrar/ocultar y restablecer ocultación al terminar. No se limita desbloqueo legado. No se modifica formato ni KDF. b2aa995: dos pruebas Chromium; 64e09f69: CI incluye ambas. Sintaxis JS comprobada; CI pendiente.
| Nº | Estado | Evidencia / siguiente comprobación |
|---|---|---|
| 21 | Parcial | Validación nueva 12; prueba UI pendiente |
| 22 | Parcial | Validación nueva 128; prueba UI pendiente |
| 23 | Parcial | Sin reglas de composición; prueba UI pendiente |
| 24 | Parcial | Array.from y texto exacto; prueba Unicode pendiente |
| 25 | Parcial | Validación mínima; prueba UI pendiente |
| 26 | Parcial | Indicador de longitud, no fortaleza real; mejorar |
| 27 | Parcial | Comparación exacta existente; prueba negativa pendiente |
| 28 | Parcial | Control mostrar/ocultar añadido; prueba UI pendiente |
| 29 | Parcial | Sin maxlength ni trim en acceso; persistencia pendiente de auditoría |
| 30 | Parcial | Desbloqueo legado sin límite nuevo; actualización segura pendiente |
| 31 | Parcial | derive inspeccionado: PBKDF2 600000 |
| 32 | Verificado por inspección | SHA-256 explícito en derive |
| 33 | Parcial | 600000 iteraciones existentes; evaluación pendiente |
| 34 | Parcial | Medición Chromium preparada; móvil y equipo real pendientes |
| 35 | Parcial | getRandomValues 16 bytes en creación y respaldos; auditoría completa pendiente |
| 36 | Parcial | Sales nuevas aleatorias; prueba preparada |
| 37 | Parcial | AES 256 explícito; prueba preparada |
| 38 | Pendiente | Evaluación offline pendiente |
| 39 | Parcial | Formato y KDF sin cambios; regresión pendiente |
| 40 | Pendiente | Migración versionada pendiente |
| 41 | Parcial | seal/unseal inspeccionados; prueba preparada |
| 42 | Parcial | AES 256 explícito; prueba preparada |
| 43 | Parcial | IV aleatorio 12 bytes en seal; otros contextos pendientes |
| 44 | Parcial | Prueba de dos IV preparada; no garantiza ausencia global de colisiones |
| 45 | Parcial | AES-GCM autenticado; prueba alteración preparada |
| 46 | Parcial | AAD vaultId y photoSet v2; prueba preparada |
| 47 | Parcial | Pruebas de alteración y truncamiento preparadas |
| 48 | Parcial | Prueba clave incorrecta preparada |
| 49 | Pendiente | Arquitectura de envoltura pendiente; no cambiar sin migración segura |
| 50 | Parcial | Regresión de almacenamiento anterior; pruebas específicas pendientes |
No se certifica fortaleza criptográfica por inspección ni por dos IV distintos. No se introducen correlativos, fusión ni publicación.
## Segunda intervención
Ejecución 77: 68+144+43 =255/256, 43/44 Chromium 36.7 s; falla caso de creación Unicode/visibilidad (form oculto), causa no confirmada. Web Crypto aprobado; PBKDF2 101.7 ms. Commit 3f5adc5: espera a limpieza de ambos campos tras cada rechazo, diagnóstico de estado en apertura, dos pruebas adicionales: límites exactos/confirmación y alteración IV/etiqueta/sal/versión. 258 previstas; resultado pendiente.

021–025,027–028: parciales, prueba UI fallida y ampliaciones pendientes. 026 indicador de longitud solamente; 029–030 auditoría/migración pendiente. 034 medición CI única, equipos reales pendientes. 035–036 sales analizadas, cobertura completa pendiente. 038 análisis offline en diseno-criptografico.md; 039 regresión legado sintético aprobada, históricos reales pendientes. 040 y 049 diseño v3 guardado, implementación pendiente. 041,043–044,050 parciales; dos IV no demuestran unicidad global ni atomicidad ante fallos. No se cambia KDF ni formato activo.

## Tercera intervención — estado vigente
CI 79 job 143568406192 y 80 job 143568441267: 68+144+46=258/258 cada una. Fallo 77 no reproducido. Prototipo cdfc62f, pruebas 394b856, CI 77ffee6. Cuatro casos nuevos, 262 previstas; no confirmadas. Node Web Crypto aislado, no importado por producción; migración simulada en memoria, no transacción IndexedDB. No se implementa recuperación ni migración activa.

| Nº | Estado | Evidencia |
|---|---|---|
| 21 | Verificado en alcance probado | CI 79/80: límite 12, rechazo 11 |
| 22 | Verificado en alcance probado | CI 79/80: límite 128, rechazo 129 |
| 23 | Verificado en alcance probado | CI 79/80: composición libre; Unicode probado |
| 24 | Verificado en alcance probado | CI 79/80: creación y desbloqueo Unicode con espacios |
| 25 | Verificado en alcance probado | CI 79/80: vacío y 11 rechazados |
| 26 | Parcial | Indicador orientativo de longitud; no estima fortaleza |
| 27 | Verificado en alcance probado | CI 79/80: confirmación distinta rechazada sin archivo |
| 28 | Verificado en alcance probado | CI 79/80: visibilidad y ocultación |
| 29 | Parcial | Unicode exacto probado; auditoría persistencia pendiente |
| 30 | Parcial | Legado sintético aprobado; actualización pendiente |
| 31 | Verificado en alcance probado | PBKDF2 inspección y CI |
| 32 | Verificado en alcance probado | SHA-256 inspección |
| 33 | Verificado en alcance probado | 600000 evaluadas; mantener provisionalmente |
| 34 | Parcial | 101.7/83.1/73.5 ms CI; equipos físicos pendientes |
| 35 | Parcial | Sal aleatoria 16 bytes; cobertura completa pendiente |
| 36 | Parcial | Otra sal rechazada; independencia de todos contextos pendiente |
| 37 | Verificado en alcance probado | AES256 y no exportable CI |
| 38 | Verificado en alcance probado | Análisis offline documentado; sin garantía contra diccionario |
| 39 | Parcial | Regresión legado sintético; respaldos históricos reales pendientes |
| 40 | Parcial | Prototipo versionado aislado; migración activa no implementada |
| 41 | Verificado en alcance probado | AES-GCM real CI |
| 42 | Verificado en alcance probado | 256 bits CI |
| 43 | Parcial | IV 12 bytes aleatorio; otros contextos pendientes |
| 44 | Parcial | Dos IV distintos no prueban unicidad global |
| 45 | Verificado en alcance probado | Etiqueta alterada rechazada CI |
| 46 | Verificado en alcance probado | AAD alterado rechazado CI |
| 47 | Verificado en alcance probado | Contenido alterado/truncado y versión desconocida rechazados CI |
| 48 | Verificado en alcance probado | Clave incorrecta rechazada CI |
| 49 | Parcial | Prototipo raíz y HKDF cdfc62f; CI pendiente |
| 50 | Parcial | Simulación sin escritura; atomicidad real pendiente |

## Cuarta intervención
CI 84 (e416864): 68+144+49=261/262; tres pruebas V3 aprobadas; migración falló Archivo inválido por fixture sin id ni recordKeys. Corrección e70aa21, pendiente CI. Chromium experimental 53d562c, prueba IndexedDB c978339, CI bf8625c; indicador eed8758. 264 pruebas previstas. No se activa migración ni se modifica formato activo. La prueba transaccional usa un solo objeto y dos transacciones concurrentes en una conexión, aborto explícito, no corte físico ni pestañas distintas. Fotos e historiales sintéticos. 

| Nº | Estado vigente | Evidencia |
|---|---|---|
| 21 | Verificado en alcance probado | CI79/80 límite mínimo |
| 22 | Verificado en alcance probado | CI79/80 máximo |
| 23 | Verificado en alcance probado | CI79/80 composición |
| 24 | Verificado en alcance probado | CI79/80 Unicode |
| 25 | Verificado en alcance probado | CI79/80 rechazo vacío |
| 26 | Parcial | Heurística mejorada; CI pendiente |
| 27 | Verificado en alcance probado | CI79/80 confirmación |
| 28 | Verificado en alcance probado | CI79/80 visibilidad |
| 29 | Parcial | Auditoría persistencia pendiente |
| 30 | Parcial | Legado sintético; actualización pendiente |
| 31 | Verificado en alcance probado | PBKDF2 CI |
| 32 | Verificado en alcance probado | SHA256 inspección |
| 33 | Verificado en alcance probado | 600000 evaluadas |
| 34 | Parcial | Mediciones físicas pendientes |
| 35 | Parcial | Sal aleatoria; cobertura pendiente |
| 36 | Parcial | Independencia global pendiente |
| 37 | Verificado en alcance probado | AES256 CI |
| 38 | Verificado en alcance probado | Análisis offline documentado |
| 39 | Parcial | V1/V2 sintéticos; históricos reales pendientes |
| 40 | Parcial | V3 prototipo y prueba transaccional pendiente |
| 41 | Verificado en alcance probado | AES-GCM CI |
| 42 | Verificado en alcance probado | 256 bits CI |
| 43 | Parcial | IV aleatorio; cobertura pendiente |
| 44 | Parcial | Límites de uso por clave pendientes |
| 45 | Verificado en alcance probado | Etiqueta alterada CI |
| 46 | Verificado en alcance probado | AAD alterado CI |
| 47 | Verificado en alcance probado | Manipulación CI |
| 48 | Verificado en alcance probado | Clave errónea CI |
| 49 | Parcial | CI84 raíz y HKDF Node aprobados; Chromium pendiente |
| 50 | Parcial | Aborto y concurrencia experimental pendientes CI |
## Quinta intervención
CI91: 68+144+51=263/264; fallo Chromium experimentalV3 undefined. 82dd0bb encapsula declaraciones para evitar colisiones globales; fd28c87 añade comprobación de carga, interoperabilidad bidireccional y dos pestañas con aborto, error de clave duplicada y reapertura tras commit. 266 pruebas previstas, pendientes CI. No se cambia producción. Prueba entre pestañas usa valores ficticios simples, no migración integral; recarga no equivale a corte eléctrico. NIST https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38d.pdf §8.3. Límite propuesto no aplicado; diseñar presupuesto global y rotación o claves nuevas por conjunto, incluyendo copias y abortos.

| Nº | Estado | Evidencia |
|---|---|---|
| 21 | Verificado en alcance probado | CI91 regresión límite 12 |
| 22 | Verificado en alcance probado | CI91 límite 128 |
| 23 | Verificado en alcance probado | CI91 composición |
| 24 | Verificado en alcance probado | CI91 Unicode |
| 25 | Verificado en alcance probado | CI91 rechazo vacío |
| 26 | Verificado en alcance probado | CI91 heurística aprobada |
| 27 | Verificado en alcance probado | CI91 confirmación |
| 28 | Verificado en alcance probado | CI91 visibilidad |
| 29 | Parcial | Interoperabilidad con espacio final y rechazo trim programados; persistencia pendiente |
| 30 | Parcial | Legado sintético; actualización activa pendiente |
| 31 | Verificado en alcance probado | PBKDF2 inspección y CI |
| 32 | Verificado en alcance probado | SHA256 inspección |
| 33 | Verificado en alcance probado | 600000 evaluadas |
| 34 | Parcial | Dispositivos físicos pendientes |
| 35 | Parcial | getRandomValues 16 bytes en envoltura; revisar todos contextos activos |
| 36 | Parcial | Sal nueva al reenvolver CI91; independencia global pendiente |
| 37 | Verificado en alcance probado | AES256 CI |
| 38 | Verificado en alcance probado | Análisis offline documentado |
| 39 | Parcial | Legado v2 sintético CI91; V1/V2 experimental pendiente |
| 40 | Parcial | V3 aislado; migración activa pendiente |
| 41 | Verificado en alcance probado | AES GCM CI91 |
| 42 | Verificado en alcance probado | 256 bits CI |
| 43 | Parcial | IV 12 bytes random; inventario completo pendiente |
| 44 | Parcial | NIST SP800-38D §8.3 máximo global 2^32 invocaciones por clave con IV aleatorio; proponer margen 2^20 y rotación antes del límite, contabilizar intentos incluso abortados, copias/rollback; no implementado |
| 45 | Verificado en alcance probado | Etiqueta 128 bits V3 y manipulación CI91 |
| 46 | Verificado en alcance probado | AAD CI91 |
| 47 | Verificado en alcance probado | Rechazo manipulación CI91; truncamiento interoperable pendiente |
| 48 | Verificado en alcance probado | Clave errónea CI91 |
| 49 | Parcial | Raíz/HKDF Node CI91; navegador pendiente |
| 50 | Parcial | Pruebas de aborto, error ConstraintError y concurrencia entre pestañas programadas; no cuota física ni corte eléctrico |
## Sexta intervención — condiciones de cierre
Al consultar, CI92–94 en progreso; último resultado confirmado CI91 263/264. No se atribuye éxito a 266 ni se aplica corrección adicional sin diagnóstico. Nuevas pruebas 269 previstas. Inventario estático index.html: sales de 16 bytes en creación vault, makeBackup JSON y blockEncode pdoc; derive reutiliza sal almacenada al abrir. IV 12 bytes en seal (vault V2 y escrituras), photoWrite (fotos), miniRead (miniaturas), makeBackup (JSON), blockEncode/add (cada bloque pdoc). Las tres primeras comparten vaultKey y presupuesto de invocaciones; AAD distinto no separa claves. Restauración conserva contexto activo o deriva según formato; no constituye nueva fuente aleatoria adicional. V3 Node y browser: wrap sal 16/IV 12, seal IV 12 por dominio HKDF, raíz 32/id 16 aleatorios. Rewrap nueva sal. Rotación experimental mediante create con raíz nueva cada intento, no contador persistente; no controla uso arbitrario de seal ni rewrap, ni garantiza unicidad absoluta. No integrar hasta diseñar protocolo de generaciones, autenticación del conjunto y protección frente a rollback; copias viejas siguen descifrables con credenciales originales. NIST SP800-38D §8.3. Prueba nueva entre pestañas V3→V3 con fotos e historial sintéticos, no lectura de fotos legado real. Cierre requiere CI verde, mediciones físicas, pruebas históricas, integración autorizada en fases siguientes, cuota real e interrupciones, revisión de claves y límites. Sin cambios producción.

| Nº | Estado | Evidencia |
|---|---|---|
| 21 | Verificado en alcance probado | CI91 mínimo |
| 22 | Verificado en alcance probado | CI91 máximo |
| 23 | Verificado en alcance probado | CI91 composición |
| 24 | Verificado en alcance probado | CI91 Unicode; prueba exacta nueva |
| 25 | Verificado en alcance probado | CI91 rechazo |
| 26 | Verificado en alcance probado | CI91 indicador |
| 27 | Verificado en alcance probado | CI91 confirmación |
| 28 | Verificado en alcance probado | CI91 visibilidad |
| 29 | Parcial | de1b85a inspección almacenamiento y NFC vs NFD pendiente CI |
| 30 | Parcial | Actualización legado pendiente |
| 31 | Verificado en alcance probado | derive PBKDF2 inspección |
| 32 | Verificado en alcance probado | SHA256 inspección |
| 33 | Verificado en alcance probado | 600000 evaluadas |
| 34 | Parcial | Mediciones físicas pendientes |
| 35 | Parcial | Inventario de tres generadores de sal activos y V3 |
| 36 | Parcial | Vault comparte clave con foto y miniatura; backups nuevas sales; separación V3 experimental |
| 37 | Verificado en alcance probado | 256 bits CI91 |
| 38 | Verificado en alcance probado | Amenazas offline documentadas |
| 39 | Parcial | V1/V2 histórico real pendiente |
| 40 | Parcial | Migración principal no autorizada |
| 41 | Verificado en alcance probado | AES GCM CI91 |
| 42 | Verificado en alcance probado | 256 bits CI91 |
| 43 | Parcial | Inventario cinco llamadas activas y dos por variante V3 |
| 44 | Parcial | Rotación experimental por generación 7982e7f pendiente CI; presupuesto global no implementado |
| 45 | Verificado en alcance probado | Etiqueta CI91 |
| 46 | Verificado en alcance probado | AAD CI91 |
| 47 | Verificado en alcance probado | Manipulación CI91 |
| 48 | Verificado en alcance probado | Clave incorrecta CI91 |
| 49 | Parcial | V3 Node CI91; Chromium pendiente |
| 50 | Parcial | Sustitución V3 cifrada entre pestañas 7982e7f pendiente; no migración legado integral |
### Evidencia posterior CI93
265/266 (53/54 Playwright). Interoperabilidad y truncamiento, concurrencia dos pestañas y error de escritura aprobados. Prueba original falla page.evaluate:null; se evita rechazo prematuro tx.onerror para resolver aborto esperado en onabort, hipótesis pendiente de CI. 029 parcial por persistencia; 049 parcial por integración; 050 parcial por migración integral. 269 previstas. No certificación.

## Séptima intervención
CI98 268/269; persistencia Unicode, rotación, interoperabilidad y primera migración experimental aprobadas. Sustitución cifrada entre pestañas falla null; corrección 616af6d pendiente CI. Matriz literal y condiciones en cierre-fase-2.md: 22 verificadas en alcance probado, 8 parciales. Cierre no aprobado ni efectivo. Fase 3 no iniciada.
