# RC1 M2 — Fase 4 (081–100): cambio y recuperación de contraseña
Inicio: 2026-12-08. Base de cierre fase 3 a3032a73a6f68eba3b4210d66143c53e4794749f; candidato funcional congelado c22bebe5f57dd716e31cfc1e964ee11e71a47faf. Rama rc1-m2-seguridad. CI336–341 exitosas; CI341 (47712703782, job 146281847149) logs 68 auditoría + 144 formularios + 141 Playwright = 353/353. Fase 3: 20 V/9 P/1 B. Mantener 066 B, 069 P, F19 bloqueada hasta integración y pruebas reales; no activar V3, migración principal, correlativos, fusión ni publicación. Datos exclusivamente ficticios. Windows plataforma principal; Android no ejecutado por decisión del titular. Cualquier sustitución del candidato exige nueva regresión y validación Windows de rutas afectadas.

## Plan propuesto
D01 auditoría y ampliación del prototipo aislado; D02 validación de credenciales, confirmaciones y conservación; D03 arquitectura y migración reversible experimental; D04 generación y custodia; D05 recuperación/regeneración/desactivación; D06 autorizaciones y concurrencia/offline; D07 compatibilidad/respaldo y pruebas Windows; D08 regresión y cierre. El prototipo actual no constituye un candidato funcional V3; preparar candidato separado antes de integración y no sustituir los cuatro recursos activos en esta intervención.

## D01 — Revisión de partida (sin reclasificar)
| Nº | Requisito literal | Evidencia previa y trabajo pendiente |
|---|---|---|
| 081 | Exigir autenticación mediante la contraseña vigente. | storageAuth/m2Consume, F14, prueba cambio de contraseña offline y rechazo de incorrecta. Revisar alcance por operación y cancelación. |
| 082 | Validar la longitud y características de la contraseña nueva. | m2PasswordValid 12–128 puntos de código; no normaliza; UI V2 rechaza igual a anterior. Ensayar límites en cambio y recuperación. |
| 083 | Solicitar confirmación de la nueva contraseña. | Prompt V2 compara exactamente. Verificar discrepancia, cancelación y Unicode. |
| 084 | Generar nuevos parámetros criptográficos cuando corresponda. | m2RotatePassword genera sal, nuevo conjunto fotográfico e IV por foto; V3 rewrap nueva sal/IV. Comparación específica pendiente. |
| 085 | Proteger nuevamente la clave de datos o recifrar el archivo según la arquitectura adoptada. | V2 recifra y verifica filas/fotos; V3 reenvuelve raíz experimental. Integración pendiente. |
| 086 | Conservar registros, fotografías, documentos e historiales. | F14 y pruebas V2 cambio/aborto; falta fixture integral de documentos e historiales. |
| 087 | Verificar la conservación de la configuración institucional. | rcSnapshot y guardas config; F14 operador. Prueba diferencial de configuración pendiente. |
| 088 | Simular interrupciones durante el cambio de contraseña. | Prueba V2 fallo inyectado al recifrar foto conserva original. Ampliar antes/durante/después de commit sin cortar energía. |
| 089 | Impedir cambios concurrentes incompatibles. | Web Locks, busy, revisión de fotos, CAS, F14 bloqueo entre pestañas; carrera real de cambio de credenciales pendiente. |
| 090 | Comprobar que la contraseña nueva funciona y que la anterior deja de permitir el acceso al archivo activo. | Pruebas V2 recifrado y F14; comprobar también recuperaciones V3 y respaldos históricos. |
| 091 | Incorporar una clave de recuperación como función opcional. | Prototipo experimental; sin UI ni persistencia activa. |
| 092 | Generar claves de recuperación con suficiente entropía criptográfica. | crypto.getRandomValues 32 bytes en prototipo; revisar formato y producción. |
| 093 | Mostrar la clave únicamente durante su generación o regeneración autorizada. | No existe UI activa. Diseñar visualización efímera y revocación. |
| 094 | Solicitar confirmación de que el usuario ha guardado la clave. | Pendiente UI y confirmación antes de commit. |
| 095 | Impedir el almacenamiento de la clave de recuperación en texto plano. | Prototipo conserva envoltura, no secreto en candidato; inspección de persistencia real pendiente. |
| 096 | Permitir establecer una nueva contraseña mediante una clave de recuperación válida. | D01 añade reset experimental; integración, transacción, confirmación y UI pendientes. |
| 097 | Rechazar claves incorrectas, alteradas o revocadas para el archivo activo. | CI341 prototipo regeneración/manipulación; D01 pruebas adicionales pendientes de CI. |
| 098 | Permitir regenerar o desactivar la recuperación mediante autenticación adicional. | Prototipo regeneración previo y desactivación D01; falta autorización de uso único y persistencia real. |
| 099 | Impedir contraseñas universales, puertas traseras y mecanismos externos de recuperación. | Arquitectura local sin mecanismo externo en prototipo; revisar todas rutas al integrar. |
| 100 | Documentar la pérdida irreversible de acceso cuando no se dispone de ninguna credencial válida, así como las limitaciones de revocación respecto a respaldos anteriores. | Documentado en cierre fase 3/diseño; mantener advertencias y futura UI. |
Todos los requisitos nuevos permanecen pendientes de dictamen individual, no se confunde evidencia de prototipo con cumplimiento activo. Fuente literal matriz-250.md.

## Hallazgos de auditoría D01
- El V2 activo m2ChangePassword exige autenticación, nueva contraseña distinta y confirmada, respaldo preventivo externo verificado y confirmación de custodia. m2RotatePassword valida filas/fotos, compara instantánea y usa transacción IndexedDB con CAS y revisión de fotos. Configuración institucional sigue en localStorage. 
- Hallazgo confirmado por inspección: m2RotatePassword rechaza claves fotográficas huérfanas antes de recifrar. F17 registró 23 residuos en lote 50. No es evidencia de fallo del archivo actual ni causa conocida; mantener diagnóstico no destructivo, no limpiar perfil ni forzar guardas. Probar flujo de aviso y resolución segura en copia ficticia, previa autorización y respaldo.
- La contraseña del respaldo preventivo se compara con la contraseña NUEVA, no se verifica que difiera de la vigente en esta ruta; independencia efectiva respecto de ambas requiere revisión. No cambiar código activo en D01.
- Referencias temporales/strings/GC no controlables; prototipo no verifica sesión, autorización de uso único, UI, persistencia atómica, custodia, cuota o migración integral. No asumir que los algoritmos por sí solos satisfacen 066/069.

## D01 — implementación y pruebas propuestas
4dad4e2 amplía exclusivamente prototipo-browser.js: resetPasswordWithRecovery autentica secreto, valida 12–128 puntos de código y confirmación exacta, verifica bloques, rechaza reutilización de contraseña actual cuando la envoltura vigente puede abrirse con ella, genera/verifica nueva envoltura, limpia raíz/buffer comprobación; conserva la envoltura de recuperación y bloques. disableRecovery autentica contraseña vigente, verifica bloques y devuelve candidato sin envoltura de recuperación. No escritura, no cambio del objeto origen. No implica revocación de copias antiguas; no garantiza detectar envoltura anterior dañada ni borrado físico.
9736481 añade tres pruebas a transaccion-v3.spec.cjs: restablecimiento offline con preservación, rechazo de ocho variantes y desactivación offline/recreación. 356 pruebas previstas (68+144+144); pendiente CI. Los cambios no se importan en aplicación activa. No atribuir aprobación hasta revisar logs. D01 permanece en verificación. Siguiente: confirmar CI, ampliar pruebas V2 (configuración, límites, interrupción/carrera y residuos) y revisar diseño de candidato experimental separado.

## D01 — Validación CI344 (2026-12-08)
CI344 (48085485172), commit e9ab114ce99893776a21e07b6ebf8cac426efeb8, job 147544698918, concluida success. Logs directos: 68 auditoría + 144 formularios + 144 Playwright = 356/356. Pruebas 129–131 aprobadas: restablecimiento offline (777 ms), rechazo de credenciales/confirmaciones/bloques alterados (443 ms), desactivación offline y conservación de copia anterior (647 ms). CI343 seguía in_progress en instalación Chromium/dependencias al consultar, antes de Playwright; no se identifica causa exacta ni se acredita ese run. CI344 posterior contiene las mismas pruebas y prototipo. Nuevas funciones acreditadas únicamente en prototipo aislado; D01 revisión y ampliación inicial verificadas, trabajo residual pasa a D02 y siguientes. No modificar estados 066/069 ni activar V3. Candidato funcional intacto.
