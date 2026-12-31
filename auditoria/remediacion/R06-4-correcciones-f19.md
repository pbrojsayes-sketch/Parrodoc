# R06.4 — Correcciones focalizadas tras F19 en Windows (30-12-2026)

Evidencia reportada por el usuario en la instalación aislada R06.2a/R06.3a: creación del archivo cifrado, acceso, una partida sacramental, fotografía vinculada y corrección guardada versión 2. El intento de recuperar la misma partida desde el archivo no cambiaba de vista; al usar Corregir sí se mostraban los datos. El mensaje de campos obligatorios era genérico.

Corrección: el controlador original indica éxito tras confirmación y carga completa; la transición al editor depende del éxito, no de que el identificador sea distinto. Cancelar permanece en el archivo. Se añaden diagnósticos de campos y fechas en alta, vista previa y corrección, sin modificar las reglas de validación, la persistencia, cifrado, autenticación, formatos o correlativos. Se cambia la identificación del shell y sus huellas; el servidor R06.4 verifica los nuevos bytes y la CSP.

Validación: conservar la evidencia de las 573 pruebas anteriores de R06.2; ejecutar sólo la comprobación de regresión focalizada de R06.4 y comprobar reapertura offline. La comprobación física offline en Windows y el cierre de la candidatura quedan pendientes. No publicar, fusionar, migrar a main, emitir correlativos ni introducir datos reales. El candidato congelado y las ramas ajenas quedan fuera del alcance.
