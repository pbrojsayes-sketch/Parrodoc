# Plan de cierre técnico — RC1 M2 fase 3

Base funcional congelada: 9b675c000afffaad2a5ed64513ec62f6ae98d377. Base auditada CI230: d83956cc79319f9a83aeba75ddf40610ed7e3edb. [CI230](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47118513082): 325/325 (68+144+113). [Matriz consolidada](matriz-consolidada-051-080.md): 14 V, 15 P, 1 B. Clasificación V significa cumplimiento en alcance probado/documental, no certificación universal.

## 1. Pendientes automatizables antes de validar dispositivos

| Grupo | Requisitos | Acción y criterio de aceptación |
|---|---|---|
| C01 | 053–056,076–079 | Revisar vida de referencias y limpieza. Observación estática: el listener pagehide se registró con la referencia de lockVault anterior a los wrappers finales; probar evento real/simulado y corregir despacho a función vigente si procede. Comprobar ausencia de sesión, datos y vistas después de revocación; no prometer borrado físico de memoria JS. |
| C02 | 064,067,068,079 | Revisar saveInstitution: usa storageExclusive y storageAuth pero no establece busy propio ni verifica una instantánea de configuración anterior/actual. Probar cambios de formulario/configuración y bloqueo durante autenticación; impedir guardado de selección distinta a la autorizada y sobrescritura concurrente obsoleta. |
| C03 | 067,068,076,077,079 | Revisar adminCSV/adminPDF: autorizan filas capturadas, pero no verifican explícitamente filtro vigente tras autenticación. Probar cambio de filtro/estado durante derivación y revocación; no exportar datos distintos a selección autorizada. Probar expiración y consumo por ruta, con datos ficticios. |
| C04 | 058,064,067,068,079,080 | Probar cancelaciones y revocaciones en todas rutas restantes, concurrencia y diagnósticos; registrar lo que se comprueba y lo que sigue limitado por plataforma. |
| C05 | 069 | Nueve categorías integradas ya tienen al menos un recorrido offline. No cerrar el requisito integral hasta resolver alcance de recuperación V3 y validar dispositivos. |

Observaciones C01–C03 son hallazgos de revisión estática, no fallos reproducidos en CI230. No se cambió código en la intervención de consolidación. Si se corrige código funcional, repetir regresión, actualizar candidato e identificadores del lanzador y validar Windows nuevamente.

## 2. Pruebas físicas y capacidad

Usar [protocolo F01–F19](protocolo-dispositivos.md) y [registro](resultados-dispositivos.md). F01–F18 pendientes en Windows y Android según aplicabilidad; F19 bloqueado por V3. Prioridad: F06–F10, F16 y F18 para 054,058,074–080; F02/F11–F15 para autenticación y concurrencia; F17 para capacidad. Utilizar solo datos ficticios, sin red pública, sin publicación. Se requiere participación del titular y dispositivos reales. Lanzador Windows 7 verifica preparación aislada y hashes; no acredita ejecución interactiva.

## 3. Decisión sobre requisito 066

Nueve de diez operaciones sensibles integradas, nueve con escenario offline comprobado. La recuperación V3 experimental (pruebas CI230 99–100) no equivale a integración en formato activo. Alternativas: mantener fase abierta hasta autorización explícita de integración futura, o aceptar un cierre técnico condicionado con 066 y 069 pendientes y un plan de reanudación. No activar migración principal ni cambiar criterios unilateralmente. La segunda alternativa no es aprobación integral ni publicación.

## 4. Criterio de entrega

- Regresión del candidato final exitosa, evidencias individualizadas y limitaciones registradas.
- Resultado de casos físicos con identificación de versión y dispositivo, o constancia explícita de no ejecución.
- Decisión explícita sobre requisito bloqueante y demás parciales no resueltos.
- Informe de cierre con dictamen por requisito, sin afirmar seguridad absoluta. Sin correlativos, sin activar migración principal, sin fusionar con main y sin publicar.

## 5. Estado actualizado tras CI264
C01–C04: concluidas en su alcance automatizado (CI236/246/250/264 respectivamente). C05: consolidada para nueve operaciones integradas; requisito 069 permanece parcial por V3 y físicos. Base vigente c22bebe, CI264 353/353, lanzador fd8f3a8 y Windows 8 (47154502875) exitoso. 14 V/15 P/1 B sin cambios. C06: preparación automatizada aprobada, ejecución física F01–F18 pendiente en ambos dispositivos; F19 bloqueado. C07: decisión explícita requerida; no activar migración. C08: pendiente de resultados y decisión. Las observaciones de sección 1 son históricas; no constituyen defectos actuales sin nueva evidencia.

## 6. Alcance vigente aprobado por el titular — 2026-12-06
C06: campaña funcional Windows concluida; 17 PASS y F17 PASS funcional/documentación parcial (18 ejecutables), F19 bloqueada. Android no ejecutado y fuera del alcance obligatorio por decisión expresa: PC uso ordinario, móvil únicamente eventual emergencia. No se acredita compatibilidad móvil. Se recomienda comprobación mínima ficticia antes de uso móvil real, sin convertirla en requisito de cierre de esta fase. Se conservan cinco informes F17 no localizados, discrepancia documental de progresión, 23 residuos fotográficos, persistencia no concedida y limitaciones históricas (incluido Edge); no se declaran resueltos ni se exige repetir campaña por defecto. La matriz 14 V/15 P/1 B sigue vigente hasta revisar evidencia requisito por requisito. Próxima intervención C07: decidir explícitamente integración autorizada de recuperación V3 o aplazamiento y cierre condicionado; no activar V3/migración por esta decisión de alcance. C08: regresión final, verificación de candidato y dictamen con limitaciones. El cierre funcional C06 no autoriza producción, fusión, publicación ni correlativos.

## C07/C08 — cierre condicionado aprobado (2026-12-06)
El titular aprueba expresamente aplazar la integración V3 y resolución de 066 a fase 4 (081–100) y continuar con regresión final y cierre condicionado. C07 concluida por decisión registrada en [dictamen-C07-066.md](dictamen-C07-066.md) (af65588), no por cumplimiento de 066. C08: revisión individual de 30 requisitos (ede1eb7), 20 V/9 P/1 B; se promueven 058,074–077 y 080 con evidencia específica Windows/CI, no por exclusión Android. Regresión [CI335](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47712272517) comprobada en logs: 353/353 (68+144+141), mismo candidato funcional c22bebe y suite intacta; commits posteriores solo documentación. Ficha de dispositivos consolidada b0c1dbd. Dictamen [cierre-fase-3.md](cierre-fase-3.md) (2c341c7) recoge condiciones, límites y traslados. C01–C08 concluidas en alcance definido; fase 3 cerrada de forma condicionada, no integral. Pendientes 053–056,064,067–069,079 y 066 B, F19 bloqueada; F17 documentación parcial, residuos y persistencia pendientes. Android no ejecutado por decisión del titular. Próxima fase 4: cambio y recuperación de contraseña, requisitos 081–100 y resolución de 066/069/F19 en candidato separado; no activación principal de V3 ni migración, no correlativos, fusión o publicación. No se inicia implementación de fase 4 en este cierre.
