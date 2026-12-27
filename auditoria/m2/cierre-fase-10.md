# Cierre condicionado de la fase 10 — RC1 M2

Fecha local: 26/12/2026, El Salvador. Intervención P10.6. Rama `rc1-m2-seguridad`. Corte de evidencia `ec09dd791bcd0d2cbeca5e2721111da6544e2b43`. Dictamen de auditoría, **no aprobación de explotación, promoción ni migración**. Se mantienen la matriz literal y los bloqueos anteriores. Aceptación del titular pendiente.

## 1. Evidencia y regresión

[CI #446](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52032356913), job 160881614768, commit exacto del corte: completed/success, **479/479** (68 lógica + 144 formularios + 267 Playwright). El log directo confirma 68 pruebas satisfactorias, 144 totales de formularios y 267 passed. Desde el cierre P9.6 (476/476) hay tres casos Playwright nuevos; no sumar ejecuciones completas ni controles locales auxiliares.

| Intervención | Evidencia |
|---|---|
| P10.1 | [fase-10.md](fase-10.md) §1 e [inventario](inventario-dependencias-p101.json); 476/476 [CI](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51612346872). |
| P10.2 | §3 e [integridad](integridad-cadena-p102.json); 476/476 [CI](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51617916390). |
| P10.3 | §4, [registro redactado](revision-exposicion-p103.json), [procedimiento](procedimiento-actualizacion-p103.md); 476/476 [CI](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51620314887). |
| P10.4 | §5: [CI](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51632651654), 478/478; P104_SCOPE y P104_UPDATE confirmados nuevamente en #446. |
| P10.5 | §6: CI #446, P105_OFFLINE_ISOLATION completo y aprobado; corrige expectativa del instrumental de constancia literal, no la plantilla ni el candidato V2. Los fallos previos #444/#445 quedan documentados en §6.3–4. |

**P10.5, resultado definitivo:** corte real de transporte del servidor local, recarga mediada por SW, rechazo de credencial, bloqueo manual y al umbral simulado de inactividad, descarte de borrador, escritura offline de partida y foto, reconexión, vista previa preservada, igualdad exacta de persistencia cifrada y de recursos cacheados. Observador HTTP: 12 eventos, 8 del worker; cuatro sondas positivas (dos de página y dos de worker, todas interceptadas); cero solicitudes inesperadas/bloqueadas y cero WebSocket. realData=false. La aplicación no añade el nombre de índice a una transcripción literal que no lo contiene. Permite ratificar 218 V en alcance ensayado; no sustituye cronometraje físico ni demuestra aislamiento de todos los protocolos o actualización funcional. No hay nueva validación manual. Se reusa la ratificación del operador F04/F07/F16/F18 en su alcance.

**P10.4, límites confirmados:** cuatro cuerpos precacheados exactos, scope /p104/, sin caché dinámica, ruta exterior no controlada y namespace por origen. B online/A offline sin cambio de worker; instalación fallida preserva caché/controlador anteriores. Activación B reemplaza la misma caché, deja documento antiguo con controlador nuevo y elimina una caché de otro ámbito con igual prefijo; conserva la ajena sin prefijo. B offline con fila/foto/estado cifrado exactos. Son cambios inertes de recursos, no versión funcional ni esquema nuevo.

## 2. Conservación de candidatos

[Comparación apertura → corte](https://github.com/pbrojsayes-sketch/Parrodoc/compare/8b7ac938bde5ea0312173d81c2e18df594fc72c4...ec09dd791bcd0d2cbeca5e2721111da6544e2b43): ahead 9, behind 0; ocho rutas distintas, todas en auditoria/m2. Árboles recursivos no truncados: 76 blobs idénticos, seis nuevos, dos modificados, cero eliminados. Rutas afectadas: cierre-fase-9.md, diagnostico-sw-p104.cjs, fase-10.md, integridad-cadena-p102.json, inventario-dependencias-p101.json, procedimiento-actualizacion-p103.md, revision-exposicion-p103.json, seguridad.spec.cjs. En particular conservados index.html (9dcab42825ad59fa7fa519b482cb986fb1cffd48), sw.js (877d02af265a08be00c037a1c9096d33be94bc1b), manifest.webmanifest (1ccd9a9e9ea138071c3aeda76606fd41a6438ff1), icon.svg (dc2784a2c0d850f92d5bdd69b926d15ecceb70cc), matriz literal (5f6769f06c6f4b946a8fe896a18888fd66a822d0), candidatos experimentales y los workflows. Comparación por identidad de blobs, no nueva verificación de distribución física; P10.2 sí recalculó bytes/huellas de los cuatro recursos congelados.

## 3. Matriz individual 201–220

V = verificado en alcance explícito; P = parcial, falta cobertura/remediación; B = bloqueado. Se conserva [matriz literal](matriz-250.md), sin alterar sus estados iniciales.

| Nº | Requisito literal | Estado | Evidencia, límite y acción |
|---|---|---|---|
| 201 | Inventariar las dependencias utilizadas en producción. | V | P10.1: cuatro recursos propios y APIs nativas; no paquete de producción declarado. Dependencias de navegador/SO identificadas; parches del titular no medidos. |
| 202 | Inventariar las dependencias utilizadas para pruebas. | P | P10.1 inventario directo y runtimes; faltan transitivas/binarios/SO resueltos y SBOM exhaustivo. |
| 203 | Identificar y fijar las versiones correspondientes. | P | Playwright directo fijado; acciones por tag, Node/Python/runner flotantes, sin locks completos ni hashes; remediación aparte. |
| 204 | Evaluar vulnerabilidades conocidas en las dependencias. | P | P10.1 fuentes y avisos concretos; Chromium CI antiguo y driver Python requieren atención, no revisión íntegra del grafo ni dictamen libre de CVE. |
| 205 | Eliminar recursos externos innecesarios. | V | P10.2 revisión de los cuatro recursos congelados: no referencias externas declaradas innecesarias. Dependencias de auditoría separadas; no garantía de red universal. |
| 206 | Verificar la integridad de los recursos distribuidos. | P | P10.2, igualdad 4/4 de bytes de candidato y huellas Git/SHA-256 recalculadas; paquete C06 histórico no recuperable en revisión y entrega física no revalidada. |
| 207 | Evaluar y aplicar referencias SHA inmutables para las acciones de CI cuando corresponda. | P | P10.2 cinco referencias resueltas/contrastadas; YAML sigue usando tags, sin lock de acciones ni aplicación autorizada. |
| 208 | Mantener los permisos mínimos necesarios en GitHub Actions. | V | P10.2 tres YAML con contents:read y metadata:read implícito; evidencia acotada a workflows, no configuración global/histórica. |
| 209 | Impedir la exposición de contraseñas, secretos o información parroquial en el repositorio y en CI. | P | P10.3 revisión redactada 81 blobs y seis logs, sin exposición real confirmada; no historial/adjuntos completos, secretos activos ni configuración global. |
| 210 | Establecer un procedimiento controlado de actualización y regresión de dependencias. | V | Procedimiento documental con puertas de aprobación, inventario/lock, regresión y reversión; no aplicado. |
| 211 | Auditar los recursos almacenados en caché. | V | P104_SCOPE: cuatro cuerpos estáticos SHA-256 exactos, sin caché dinámica en ámbito ensayado. |
| 212 | Impedir el almacenamiento persistente de información confidencial descifrada en la caché de la aplicación. | V | E02/P7.1/P9.5 y P104: cuatro recursos estáticos, sin marcadores confidenciales ficticios; no cubre todos los almacenes ni navegadores. |
| 213 | Revisar el alcance y comportamiento del service worker. | V | P104_SCOPE: alcance /p104/, fallback 404 a shell y namespace compartido por origen; revisión efectuada, no acredita seguridad de host real. |
| 214 | Comprobar la actualización segura de recursos. | P | P104_UPDATE: fallo conserva versión anterior, pero nombre fijo y B online/A offline sin cambio del worker; activación segura/versionada no acreditada. |
| 215 | Eliminar cachés obsoletas sin eliminar los archivos parroquiales. | P | P104_UPDATE: persistencia exacta, pero limpieza por prefijo elimina otra caché de diferente ámbito del mismo origen. Requiere limitar identidad/versión. |
| 216 | Evaluar los riesgos de pestañas abiertas con versiones anteriores. | P | P104_UPDATE demuestra documento antiguo con nuevo controlador; coordinación/mitigación pendiente y sin pruebas de cambios incompatibles. |
| 217 | Verificar el desbloqueo sin conexión. | V | F04, P104_UPDATE y P105: desbloqueo, rechazo de credencial, reapertura con corte real de transporte de laboratorio. |
| 218 | Verificar el bloqueo automático y manual sin conexión. | V | P105 #446: ambos bloqueos, descarte de borrador, limpieza y persistencia intacta; umbral interno simulado, no cronometraje físico nuevo. |
| 219 | Impedir la sincronización externa no autorizada de información parroquial. | P | P105: sondas positivas separadas, cero intentos inesperados/bloqueados/WebSocket observados; limitación instrumental, otros protocolos, host y entorno real no certificados. |
| 220 | Comprobar la conservación de datos y funciones después de actualizar la aplicación. | P | P104 y P105: partida/foto/estado exactos, vista previa tras reconexión, actualización inerte de recursos; sin actualización funcional ni de esquema. |

**Balance P10.6: 9 V (201,205,208,210–213,217–218) / 11 P / 0 B nuevos. Total 20.** Acumulado fases 3–10 (051–220): **90 V / 67 P / 13 B**, total 170 (81/56/13 previos). No extrapolar a los 250. Bloqueos vigentes: 066,091,096,107,118,119,120,124,125,127,130,139,178. 069 P y F19 bloqueada. Todas las reservas previas R9-A–D permanecen.

## 4. Reservas y condiciones de promoción

- R10-A (202–204,206–207): inventario resuelto, locks y huellas, revisión de avisos y actualización controlada de herramientas (especialmente Chromium y driver Python), verificación de artefacto/entrega. No cambiar workflows/dependencias sin autorización separada.
- R10-B (209): evaluación histórica/configuración de prevención de exposición y logging/artefactos, sin mostrar valores, acceder a archivos reales ni borrar historial.
- R10-C (214–216): caché versionada por instancia/ámbito, validación previa a activación, fallback exacto, limpieza restringida y coordinación de pestañas/operaciones sensibles. No borrar perfil ni cachés reales.
- R10-D (219–220): política efectiva de entrega/aislamiento, verificación diferencial de canales pertinentes y actualización funcional/esquema autorizada con fixtures, conservación y reversión. No confundir cero eventos observados o 479 éxitos con seguridad universal.
- Resolver bloqueos anteriores y verificar condiciones de entrega y custodia antes de aprobar M2. No correlativos, migración principal, fusión, publicación ni emisión real.

## 5. Próxima fase propuesta (sujeta a aceptación)

Fase 11: impresión, PDF, exportaciones y panel de seguridad/privacidad/autonomía (221–240). Propuesta de organización, a confirmar al abrir: P11.1 (221–225) sesión, expedición/reimpresión, bloqueo y recursos temporales; P11.2 (226–230) advertencias PDF/CSV, fórmulas, exclusión de identificadores impresos y custodia; P11.3 (231–235) panel y controles existentes; P11.4 (236–240) acontecimientos locales, operaciones sensibles, autonomía, minimización y orientaciones de privacidad; P11.5 dictamen individual. Reutilizar evidencia de fases 6–9 y controles físicos válidos, distinguir stub de impresión frente a PDF/papel, sólo ensayos diferenciales necesarios y sin modificar candidatos. No anticipar aprobación de integración del panel ni iniciar emisiones reales.

Se solicita aceptación expresa del cierre condicionado de fase 10 antes de abrir fase 11. El commit de este documento disparará el CI ordinario; su resultado no se anticipa. No se requiere campaña manual adicional para este cierre.

## 6. Aceptación expresa y apertura de fase 11

26/12/2026, El Salvador. El titular declara: «Acepto el cierre condicionado de la fase 10. Continuemos con la fase 11.» Se registra aceptación de conclusión de la auditoría, no levantamiento de reservas, bloqueos, ni autorización de promoción. CI #447 [52033720687](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52033720687) del cierre documental: en curso al corte de esta apertura; se conserva como última regresión completa observada #446 (479/479). Se abre [fase 11](fase-11.md) exclusivamente de auditoría.
