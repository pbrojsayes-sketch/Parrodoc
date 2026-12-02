# Fase 3 — primera intervención

Autorización expresa 2026-12-02; cierre condicionado fase 2 a721c3c. CI102 269/269 referencia. Implementación inicial f5601fe y caché 5122c67; 270 pruebas previstas, no acreditadas todavía. Migración V3 desactivada. No publicar ni fusionar.

| Nº | Requisito literal | Estado | Evidencia / trabajo |
|---|---|---|---|
| 051 | Impedir el almacenamiento de claves sin protección en localStorage. | En revisión | Inspeccionar todas escrituras localStorage |
| 052 | Impedir la persistencia de claves de descifrado sin protección en IndexedDB. | En revisión | Inspeccionar IDB y respaldos |
| 053 | Limitar la exposición de material criptográfico en memoria. | En revisión | Reducir referencias y temporales; pendiente |
| 054 | Eliminar las referencias accesibles a las claves al bloquear la aplicación. | En revisión | lockVault elimina vaultKey; nueva prueba pendiente |
| 055 | Invalidar operaciones asíncronas pertenecientes a sesiones anteriores. | En revisión | Auditar epoch y operaciones pendientes |
| 056 | Impedir la reutilización de sesiones cerradas. | En revisión | Auditar reapertura y referencias antiguas |
| 057 | Utilizar claves CryptoKey no exportables cuando sea técnicamente posible. | En revisión | derive no exportable; CI previo |
| 058 | Impedir la aparición de claves y contraseñas en registros de diagnóstico. | En revisión | Auditar diagnósticos |
| 059 | Evaluar la separación de claves según su finalidad criptográfica. | En revisión | V3 HKDF experimental; integración pendiente |
| 060 | Documentar las limitaciones del borrado seguro de memoria en JavaScript. | Verificado documental | JS GC no garantiza borrado físico; CryptoKey opaca; documentado |
| 061 | Verificar la creación y el desbloqueo del archivo protegido. | En revisión | CI102 creación/desbloqueo |
| 062 | Rechazar contraseñas incorrectas sin modificar los datos. | En revisión | CI102 clave errónea; comprobar no escritura |
| 063 | Incorporar retrasos progresivos ante intentos fallidos, sin eliminar registros. | En revisión | Actual 5 intentos/60s; diseñar progresivo sin afectar creación |
| 064 | Impedir autenticaciones simultáneas incompatibles. | En revisión | busy local y CAS; revisar pestañas |
| 065 | Permitir las seis operaciones ordinarias aprobadas durante una sesión válida. | En revisión | Inventariar seis operaciones |
| 066 | Exigir autenticación adicional para las diez operaciones sensibles aprobadas. | En revisión | Inventariar diez; faltan operaciones futuras |
| 067 | Vincular cada autorización adicional a la operación concreta que la solicita. | En revisión | Diseñar autorización de uso único por operación |
| 068 | Invalidar autorizaciones adicionales al cancelar, bloquear o cambiar de sesión. | En revisión | Invalidación por sesión y cancelación pendiente |
| 069 | Verificar la autenticación y las operaciones sensibles sin conexión. | En revisión | Pruebas offline específicas pendientes |
| 070 | Documentar que los límites locales de intentos no impiden ataques offline contra copias del archivo. | Verificado documental | Retardo local eludible con copia offline; documentado |
| 071 | Mantener disponible el bloqueo manual. | En revisión | lockNow existente |
| 072 | Establecer el bloqueo predeterminado tras 10 minutos de inactividad. | En revisión | 600000 ms implementado; CI pendiente |
| 073 | Permitir configurar el tiempo de inactividad desde el panel de seguridad. | En revisión | Panel configurable pendiente |
| 074 | Establecer el bloqueo después de un minuto al abandonar o minimizar la aplicación. | En revisión | 60000 ms implementado; CI pendiente |
| 075 | Comprobar el tiempo transcurrido al regresar desde una suspensión del sistema. | En revisión | Comprobar antes de actividad y pageshow; suspensión real pendiente |
| 076 | Ocultar registros, búsquedas e historiales al bloquear. | En revisión | Auditar todas vistas |
| 077 | Eliminar de la interfaz las vistas previas y fotografías confidenciales. | En revisión | Auditar fotos y previews |
| 078 | Gestionar de manera segura los formularios con modificaciones no guardadas. | En revisión | Definir descarte seguro y aviso sin persistir texto plano |
| 079 | Cancelar o invalidar operaciones pendientes de sesiones anteriores. | En revisión | Auditar pendingLock y epoch |
| 080 | Coordinar el bloqueo y la invalidación de sesiones entre pestañas cuando corresponda. | En revisión | Diseñar coordinación entre pestañas sin transmitir secretos |

Limitaciones: JavaScript no garantiza sobrescritura de memoria ni recolección inmediata; no prometer borrado seguro. Los retrasos locales no limitan ataques offline sobre copias. Bloqueo durante busy sigue diferido; revisar invalidación inmediata y limpieza integral. No se activa migración ni se cambia KDF/formato. Pendientes trasladados 036,040,044,049 requieren diseño de integración y presupuesto de claves; no cerrados.
