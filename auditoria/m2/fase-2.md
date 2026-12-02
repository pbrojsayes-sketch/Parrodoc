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
