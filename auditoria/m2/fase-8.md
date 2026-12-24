# Fase 8 — Seguridad de respaldos y restauración (RC1 M2)
Fecha de apertura: 22/12/2026, El Salvador. Aceptación expresa del cierre condicionado de fase 7 registrada en cierre-fase-7.md. Rama de auditoría `rc1-m2-seguridad`; corte inicial `901ce07bf47e886a55743f2f01ad9213aa87dab4`. El candidato de aplicación permanece congelado.

## 1. Alcance y continuidad

Se conserva el dictamen previo 55 V / 43 P / 12 B sobre requisitos 051–160; bloqueos 066,091,096,107,118,119,120,124,125,127,130,139; 069 P y F19 bloqueada. Ninguna transición de estado por la aceptación del cierre. La matriz literal queda intacta; 161–180 se evaluarán individualmente mediante evidencias, no por presencia de pruebas. No equivale a aptitud productiva.

Congelamientos de referencia: V2 `c22bebe5f57dd716e31cfc1e964ee11e71a47faf`, D07 `8734630c1a248d9fa9436d34af2022890b82df1b`, E05 `38979b566b0098af346603c37979ed01e2ece8ba`, E06 `5822e49b06944eb75a6b5f989a4c815871c36b5d`, P6.3 `b7bc028b6d1d3655576ebbd13e42f8fafe5337c2` (blob de diagnóstico `bf94bb0045fef53b51b03287ea105f9047db9bd7`), P7.2 `dd1742cee32288348737e7d048c91529b0d01c39` (blob de diagnóstico `308c0a73cc5a96ccc2a89098aec152ee496711c3`). Sin integración de prototipos, cambios en V2, datos reales, limpieza, migración principal, correlativos, activación, fusión ni publicación. Referencia previa: CI P7.6 452/452, [51111361549](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51111361549).

| Intervención | Requisitos | Alcance |
|---|---|---|
| P8.1 | 161–165 | Formatos, categorías, campos, metadatos y límites de verificación. |
| P8.2 | 166–170 | Contraseña de copia, verificación sin aplicar, registro/recordatorio, custodia externa y vigencia de credenciales. |
| P8.3 | 171–176 | Autorización adicional, estructura, diagnósticos y copia preventiva; revisión sin modificar origen. |
| P8.4 | 177–178 | Recuperación transaccional, marcadores manipulados y puertas pendientes. |
| P8.5 | 179–180 | Interrupción, repetición, concurrencia y recuperación en entorno descartable. |
| P8.6 | 161–180 | Dictamen individual, puertas, congelamiento y recomendación siguiente. |

## 2. P8.1 — Contrato de los formatos V2

No repetir E02/E03/E06, P6.1/P6.3 ni P7.2–5: se reutiliza evidencia de credenciales, anomalías semánticas, manipulación y copias históricas auténticas. Tres pruebas nuevas de caracterización (no constituyen nuevas operaciones reales). 

| Requisito literal | Foco adicional |
|---|---|
| 161. Auditar el formato de respaldo JSON. | Envoltura, carga autenticada, campos extra, fecha y fotos ausentes. |
| 162. Auditar el formato de respaldo .pdoc. | Cabecera, bloques meta/fila/foto/final, orden y detección por contenido. |
| 163. Cifrar todo el contenido confidencial de ambos formatos. | Marcadores ficticios, logotipos y datos históricos en carga cifrada, distinción explícita de envoltura pública. No prueba de inexistencia de fugas en todos los entornos. |
| 164. Incorporar registros, fotografías, documentos e historiales protegidos. | Corpus mixto de 24 modelos, revisiones, expediciones, reimpresión/anulación y asociaciones de fotografías incluidas las eliminaciones registradas. |
| 165. Incorporar la configuración institucional y el logotipo protegidos. | Configuración de seis campos, logotipo vigente y copia de configuración histórica con otro logotipo; caracterizar validación incompleta. |

### Inventario de formatos observado en el código congelado

JSON (versión interna 1): envoltura de texto con formato, salt, iv y ciphertext; una carga descifrada con version, created, rows, config y photos. PDOC (ParroDoc-blocks-v1): cabecera pública de formato, salt e id; líneas de iv/ct con meta cifrada, filas, fotografías asociadas cuando existen originales o bajas, y bloque final con contador. El identificador y la posición se usan como datos adicionales en los bloques. El formato no es idéntico al del archivo V2 activo ni al laboratorio D07/E05. La extensión no es la verificación de formato. El contrato de emisión y el de lectura no son necesariamente equivalentes.

Configuración vigente incluye parish, place, priest, diocese, contact, locality, logo y letterhead cuando presentes en origen; copia histórica se conserva dentro de expedición. Fotos originales y registro de bajas corresponden a partidas sacramentales, no a documentos administrativos; miniaturas derivadas no son originales y quedan fuera. Se trata del conjunto lógico activo, no de imagen forense del perfil del navegador, ni de inventario completo de residuos, preferencias, almacenes anteriores, claves, contraseña maestra, datos de sesión y credenciales. E06 y sus límites siguen separados. Tamaño y cantidad de bloques pueden ser observables; la envoltura no es confidencial y los extras públicos ignorados no se convierten en contenido protegido por agregarlos al archivo. No atribuir firma, procedencia, vigencia, completitud, descarga física o autorización de restauración al mero éxito de lectura.

### Pruebas incorporadas (pendientes de CI)

- P8.1.1 — un conjunto sintético de 4 modelos sacramentales y 20 administrativos, 3 fotos originales, 2 bajas, 3 asociaciones, 2 revisiones, 4 expediciones con copia histórica, una reimpresión y una anulación. Comprobación exacta por cuatro rutas de lectura y de 29 bloques cifrados PDOC; ausencia de miniatura derivada, marcadores y credenciales ficticias en serialización externa; inventario final idéntico después de leer. Sin exportación de archivos a disco ni aplicación.
- P8.1.2 — contraejemplos de envolturas JSON y PDOC con campos públicamente añadidos e ignorados; detección por contenido frente a extensión; contraste de lector PDOC directo y despachador genérico al variar espacios de cabecera. Caracterización de compatibilidad, no declaración de validación estricta ni de autenticidad de extras.
- P8.1.3 — 15 variantes autenticadas de metadatos y configuración (versión, fecha, fotos ausentes, campo raíz y fila extra, configuración nula/parcial/tipo incorrecto, logo ausente/externo/no decodificable, tipo letterhead y clave extra). Son contraejemplos de límites de validación; las discrepancias esperadas se registran como caracterización, no como aprobación semántica. Sin restaurar; inventario intacto.

Ejecución prevista: 68 pruebas de lógica + 144 de formularios + 243 de navegador = 455. Comprobación local: sintaxis de seguridad.spec.cjs con node --check, satisfactoria. Resultados de navegador pendientes de GitHub Actions; ningún estado de 161–165 se declara V hasta contrastar el resultado con el requisito literal. La auditoría no corrige las brechas observadas en esta intervención; próximas intervenciones deben cerrar el dictamen sin confundir evidencia parcial con garantía completa.

No se solicita intervención manual en P8.1. Solo se ejecutarán ensayos en perfiles ficticios descartables. Siguiente: P8.2 después de comprobar el CI y registrar resultados de P8.1.


### Resultado P8.1 contrastado con CI (22/12/2026)

Commit `3a0079ac66446bc672768cf7a24c3f680c8ff128`, [CI 51113559707](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51113559707), job 157840021431: success, registros directos 68 lógica + 144 formularios + 243 Playwright = **455/455**. P8.1.1/2/3 PASS (1.1/1.1/4.1 s). No sumar ejecuciones como pruebas distintas, ni confundir PASS de caracterización con cumplimiento.

- P81_MIXED_BACKUP_EVIDENCE: los 24 modelos (4 sacramentales + 20 administrativos), 3 originales, 2 bajas, 3 asociaciones, 2 revisiones, 4 expediciones, miniatura derivada excluida, 29 bloques cifrados PDOC y cuatro rutas de lectura exactas; inventario exacto, sin restaurar.
- P81_ENVELOPE_CHARACTERIZATION: extensión distinta indistinta del contenido en ambos archivos canónicos; campos externos agregados son ignorados por los lectores (no adquieren autenticidad); variación de espacios en cabecera PDOC aceptada por lector directo pero rechazada por despachador. Diferencia de robustez de detección; no se observa modificación del archivo activo.
- P81_AUTHENTICATED_SCHEMA_CHARACTERIZATION: 15 variantes. Ambas rutas rechazan versión distinta, tipo de campo institucional conocido incorrecto, logo ausente o URL externa. JSON admite fecha malformada/ausente y raíz extra autenticada, PDOC los rechaza; ausencia de fotos se conserva en JSON y produce lista vacía en PDOC. Ambos admiten campo extra de fila, configuración nula/parcial, logotipo con prefijo pero no decodificable, tipo de letterhead distinto de booleano y campo institucional extra. No se ha aplicado ninguna variante; inventario exacto. Precisar el contrato de lectura, diagnosticar y preservar original en candidato separado; no convertir anomalías en eliminación automática.
- Comparación del commit P8.1 contra P7.6: únicamente cierre-fase-7.md, fase-8.md y seguridad.spec.cjs; sin diferencia funcional. Dictamen individual de 161–165 se reserva a P8.6; no reclasificar ni declarar cierre de brechas por éxito técnico del CI.

P8.1 concluida como caracterización y se abre P8.2. 


## 3. P8.2 — Contraseñas, verificación sin aplicar, fecha y custodia externa

Reutilizar E02 (cifrado e independencia de credenciales y metadatos), D02 (rotación y copia preventiva) y P7.5.3 (alteración, truncamiento y copias auténticas); no repetir una campaña física. E02.2/3 distingue copia y maestra, prueba rechazo cruzado y fecha visible. P7.5.3 caracteriza autenticidad e integridad limitada al archivo examinado; no prueba frescura o procedencia. 

| Requisito literal | Foco adicional |
|---|---|
| 166. Permitir respaldos protegidos mediante la contraseña maestra. | En los dos generadores ordinarios se introduce explícitamente la maestra como contraseña de copia, no se copia una clave de sesión. Verificar qué contraseña permite leerla tras rotación. |
| 167. Permitir respaldos protegidos mediante una contraseña independiente. | Evidencia E02 y credenciales independientes originales de ambos formatos tras cambiar la maestra. |
| 168. Implementar la verificación criptográfica del respaldo sin restaurarlo. | Ruta ordinaria de verificación y denegación con nueva maestra frente a copias antiguas, aceptar clave original, invalidar selección al cambiar contraseña o archivo, comparar inventario. No aprobar semántica ni autorización de restauración. |
| 169. Incorporar recordatorios locales y registrar la fecha del último respaldo generado, sin afirmar que se guardó físicamente si no puede comprobarse. | Contrastar fecha ausente, reciente, antigua, futura e inválida; cancelación, confirmación, fechas y simulación que suprime la descarga. Distinguir estado local y evidencia externa. |
| 170. Documentar la custodia externa de respaldos y la vigencia de sus credenciales originales. | Procedimiento de custodia propuesto y límite de rotación en copias ya emitidas; no afirmar que existe custodia real. |

### Pruebas específicas (pendientes de CI)

- P8.2.1: generar JSON/PDOC mediante interfaz con la maestra vigente; conservar también dos copias independientes en memoria (E02 ya prueba independencia). Ejecutar rotación por ruta existente con credenciales ficticias y respaldo preventivo de prueba; desbloquear con nueva maestra. En los cuatro archivos anteriores intentar verificar con maestra nueva, verificar con contraseña original y cambiar entrada o selección; comprobar inventario íntegro y que no se aplica ninguna copia. Descarga en contexto temporal de CI no equivale a comprobar custodia física del titular.
- P8.2.2: cinco estados de fecha en recordatorio de Inicio y análisis de almacenamiento, seis intentos inválidos/cancelados y control de fecha de generación. Interceptar únicamente clic de enlace de descarga para simular generación verificable sin un archivo descargado; comprobar que los dos formatos registran fecha y piden comprobar descarga aun sin eventos de descarga. Caracterizar discrepancia de longitud entre maestra (12–128 puntos de código) y respaldo ordinario (mínimo 12 unidades UTF-16, sin máximo por esos manejadores) con dos entradas ficticias; la aceptación no es recomendación de fortaleza. No guardar archivos físicamente, aplicar respaldos ni alterar inventario salvo la fecha ensayada.

Ejecución prevista: 68 lógica + 144 formularios + 245 navegador = 457. Sintaxis de seguridad.spec.cjs comprobada con node --check. Resultados de navegador pendientes de GitHub Actions. No dictamen definitivo antes de leer logs.

### Procedimiento de custodia externa propuesto (no activar ni operar aún con datos reales)

1. En una futura operación autorizada, generar copia cifrada como archivo nuevo y comprobarla con su propia contraseña antes de considerar que es utilizable. Si el sistema antiguo acepta una fecha o metadato anómalo no asumir completitud; conservar la copia y escalar para revisión. La verificación de lector no sustituye un ensayo de recuperación autorizado en entorno aislado.
2. Comprobar que el fichero esperado existe en el destino bajo control del titular, con su nombre, formato, fecha de generación y tamaño. Conservar copias en ubicaciones separadas, una desconectada del equipo de trabajo; evitar sobrescribir todas las generaciones a la vez. Confirmar manualmente el guardado externo, pues la fecha local y el clic de descarga no prueban disponibilidad física. CISA recomienda mantener copias cifradas fuera de línea y probar periódicamente disponibilidad e integridad en el contexto de recuperación ante incidentes ([#StopRansomware Guide](https://www.cisa.gov/sites/default/files/2025-03/StopRansomware-Guide%20508.pdf#page=5)).
3. Registrar en inventario de custodia separado, con acceso restringido: identificador no sensible de copia, formato, fecha de generación, fecha de comprobación física, ubicación codificada, tamaño y referencia a versión de credencial (no la contraseña). Si se documenta una huella, comparar contra referencia externa de confianza; por sí misma no certifica origen, frescura ni protección contra reversión.
4. Preferir contraseña de respaldo independiente, larga y única; custodiarla por separado (por ejemplo, gestor de contraseñas bajo control del titular y procedimiento de recuperación autorizado). No introducir secretos reales en chat, informes, capturas, nombres de fichero, tickets, repositorio ni registro de custodia; no confundir esta credencial con la clave de recuperación experimental D07/E05. Evitar depender de la memoria del operador. La maestra sigue siendo una opción funcional de los generadores ordinarios, no obligación ni recomendación de reutilización.
5. Al cambiar la contraseña maestra, registrar la fecha y nueva referencia para copias posteriores; no presuponer que un respaldo ya generado se recifra ni que su contraseña caduca. Conservar acceso autorizado a la credencial original mientras existan copias que deban recuperarse; si se sospecha exposición, evaluar cada copia y generar sustitutos verificados bajo procedimientos aprobados antes de decidir su destino. Prohibido limpiar automáticamente. Una copia antigua genuina puede no representar el estado actual.
6. Recordatorio operativo propuesto: revisión semanal de existencia y disponibilidad de una copia, y copia tras cambios importantes cuando se autorice. El aviso local actual emplea un umbral de más de siete días; fecha local ausente, antigua, inválida o futura requiere comprobación, no presunción de que hay respaldo. Separar «generado», «verificado», «guardado físicamente» y «custodia comprobada»; no convertir una de esas evidencias en otra.
7. Si falla la prueba de lectura, falta el fichero o hay dudas de credencial, preservar todos los estados y archivos, registrar incidencia sin contenido parroquial ni contraseñas y detener cualquier sustitución. La siguiente prueba de autorización y restauración debe permanecer en perfiles descartables. No afirmar respaldo de perfil completo, residuos, preferencias, metadatos externos o compatibilidad entre V2 y D07/E05/E06.

### Puertas de mejora

Un eventual candidato separado debería armonizar la validación de longitud y explicar la diferencia entre usar la contraseña maestra y una independiente, señalar explícitamente que el cambio de maestra no altera copias previas, validar el campo de fecha local antes de suprimir el aviso, y rotular «último respaldo generado (guardado externo no comprobado)». No modificar el candidato congelado ni habilitar restauración real. Las brechas de P8.1 y los bloqueos acumulados siguen siendo condicionantes.

Próxima P8.3, tras comprobar P8.2: autorización adicional, estructura, diagnóstico y copia preventiva, sin aplicar datos reales.


### Resultado P8.2 contrastado con CI (22/12/2026)

Commit `01d0ecd71c068a771ed0d6bbb38feede5dfccafc`, [CI 51115108805](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51115108805), job 157845471088: success; logs directos 68 lógica + 144 formularios + 245 navegador = **457/457**. P8.2.1 y P8.2.2 PASS (2.7/1.1 s).
- P82_ORIGINAL_CREDENTIALS: tras rotar la maestra en fixture, los cuatro respaldos anteriores (JSON y PDOC, maestra original e independiente) rechazan la maestra nueva y aceptan su credencial original; cambio de entrada invalida la verificación, inventario exacto, ninguna restauración aplicada.
- P82_GENERATION_CUSTODY: ambos recordatorios aparecen si falta fecha o tiene >7 días, no con fecha reciente, futura o inválida. Seis intentos cancelados/incorrectos conservan fecha; dos generaciones verificadas con clic de descarga interceptado registran fecha, con cero eventos de descarga. Los dos casos de políticas dispares (seis caracteres suplementarios en JSON y >128 puntos de código en PDOC) son aceptados por manejadores ordinarios, no por validador de maestra. No es recomendación de seguridad. Inventario excepto fecha de generación exacto. No se acredita custodia real.
- El commit sólo modifica fase-8.md y seguridad.spec.cjs; candidatos funcionales no cambiados. P8.2 concluida como caracterización y procedimiento; no reclasificar 166–170 hasta dictamen P8.6 ni afirmar que las brechas de políticas han sido corregidas.

## 4. P8.3 — Autorización y validación anterior a la sustitución

Aprovechar E02/E03, P6.3, P6.4, P7.2/4/5, P8.1/2, pruebas offline de restauración JSON/PDOC y C04 de revocación y caída de configuración. No repetir restauraciones físicas ni integrar diagnósticos experimentales P6.3/P7.2 en V2. No aplicar ninguna copia en esta intervención; reservar fallos de staging/commit a P8.4/5.

| Requisito literal | Foco adicional |
|---|---|
| 171. Exigir autenticación adicional antes de sustituir el archivo activo. | Ruta normal con copia entrante distinta de origen: credencial de copia no autoriza operación sobre archivo activo, se exige maestra vigente y confirmaciones. |
| 172. Autenticar criptográficamente el respaldo antes de activarlo. | Copia íntegra frente a ciphertext alterado a través de verificación UI; no se habilita restauración tras rechazo y el manejador deniega sin objeto verificado. P7.5/P8.2 distinguen autenticación de frescura. |
| 173. Validar su estructura, versión y referencias internas. | Versión, unicidad de registros, modelo, vínculos fotográficos, vinculación histórica y tipos conocidos de configuración; comprobar habilitación y rechazo en UI, no sólo lector. |
| 174. Comprobar la integridad de registros, documentos e historiales. | Contrastar carga autenticada con diagnóstico semántico separado y preservar origen; comprobar campo obligatorio y tipo histórico. No confundir integridad criptográfica/estructural con validez documental, autoría o exactitud histórica. |
| 175. Comprobar la integridad de fotografías y configuración institucional. | Vínculos y tipos básicos versus imagen no decodificable, tipo de membrete y diagnóstico P6.3 aislado para foto y logotipo. No borrar/anular contenido por diagnóstico. |
| 176. Generar un respaldo preventivo protegido antes de la restauración. | Interrumpir ruta ordinaria antes de staging: cancelación, longitud y confirmación, copia preventiva JSON exacta del conjunto vigente aun con PDOC entrante distinto; denegar contraseña entrante/maestra si la preventiva es independiente. |

### Observación estática del contrato V2

La verificación selecciona archivo, descifra/valida mediante readBackupFile, asocia resultado a raw/configuración de sesión y sólo después habilita restaurar. Al iniciar restauración exige objeto verificado y snapshot de origen, confirmación, storageAuth y m2Consume vinculados a sesión/acción/objeto; solicita y confirma contraseña preventiva, genera JSON desde el snapshot activo y vuelve a leerlo; solicita guardar/confirmar antes de preparar conjunto fotográfico nuevo y transacción del archivo. La finalización transaccional y notificación de bloqueo son materias P8.4/5; no inferir su garantía de pruebas de preflight. Una confirmación humana o evento de descarga de la copia preventiva no certifica custodia externa física. Una verificación exitosa no autoriza por sí sola sustituir.

### Pruebas nuevas (pendientes de CI)

- P8.3.1 — 12 variantes por formato en UI: válida, ciphertext alterado, nueve anomalías estructurales (versión, ID duplicado, modelo, foto huérfana, foto en administrativo, ID duplicado de fotografía, referencia de revisión, referencia de expedición y tipo conocido de institución) y una variante con anomalías semánticas autenticadas. Comparar que se habilite/deshabilite coherentemente la restauración, rechazo directo del manejador sin objeto verificado, texto de estado sin valores ficticios privados en rutas fallidas. En la variante autenticada con anomalías, caracterizar aceptación por V2 y detectar separadamente campo requerido, tipo histórico, firma de foto/logotipo no decodificables y tipo de membrete. Sólo invocar diagnósticos existentes P6.3/P7.2 dentro del perfil descartable; conservar carga exacta y almacenamiento, no aplicar ni descargar. Se esperan 4 lecturas aceptadas (2 válidas, 2 con anomalías) y 20 denegadas; un PASS no convierte las anomalías en controles instalados.
- P8.3.2 — snapshot vigente con partida, documento, historial (revisión, expediciones, reimpresión y anulación), foto, baja y configuración; PDOC entrante de dos modelos y contenido distinto. Probar contraparte de la autorización con contraseña de copia en lugar de maestra vigente, cancelar contraseña preventiva, rechazar breve/no coincidente, y declinar confirmación final después de descargar copia preventiva de prueba. Comprobar contenido exacto del origen y rechazo de otras dos credenciales, inventario y verificación entrante íntegros; sentinelas locales para impedir sellado, staging fotográfico y commit si se invocaran. Ningún cambio de archivo activo ni restauración. Evento de descarga en CI no acredita custodia del titular.

Ejecución prevista: 68 lógica + 144 formularios + 247 navegador = 459. Sintaxis comprobada mediante node --check; navegador pendiente de CI. No actualizar matriz literal ni dictamen de requisitos 171–176 antes de contrastar evidencia.

### Puertas de continuidad

Separar autenticación criptográfica, estructura/referencias, diagnóstico de datos actuales e históricos, revisión autorizada y activación. No etiquetar una copia antigua auténtica como actual o sin anomalías; presentar resultados sin datos privados, preservar originales/copia preventiva y documentar decisiones. El estado «respaldo válido» de V2 no incluye todavía diagnósticos experimentales ni consentimiento sobre cada anomalía. Las verificaciones no demuestran ausencia de valores privados en cualquier ruta de error ni custodia física. Mejoras se diseñarán únicamente en candidato separado; 139/F19 y demás bloqueos subsisten. No activar correlativos, realizar migración principal, limpiar residuos reales, fusionar ni publicar.

Próxima P8.4: recuperación transaccional y marcadores, tras contrastar el resultado de P8.3.


### Resultado P8.3 contrastado con CI (22/12/2026)

Commit `899fcc104f3a18c6d4355de08031efb703dd8de6`, [CI 51117050173](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51117050173), job 157852407303: success; registros directos 68 lógica + 144 formularios + 247 navegador = **459/459**. P8.3.1/2 PASS (3.6/1.3 s).
- P83_VERIFICATION_GATE: 24 combinaciones de archivo y formato, 20 rechazos (ciphertext alterado y nueve anomalías estructurales en ambos formatos), 4 aceptaciones (una válida y otra con anomalías autenticadas por formato); las cinco comprobaciones adicionales detectan campo requerido, tipo histórico, firma de foto, firma de logo y tipo de membrete. Diagnósticos separados, no integrados; conservación exacta sin restauración.
- P83_PREVENTIVE_GATE: contraseña entrante denegada para autorizar archivo activo; cancelación, longitud insuficiente y repetición distinta denegadas; copia preventiva JSON de ensayo coincide exactamente con origen vigente, no con PDOC entrante, rechaza ambas credenciales distintas, se declina confirmación final; cero staging/commit e inventario exacto. Descarga en CI no acredita custodia física.
- Comparación contra P8.2: sólo fase-8.md y seguridad.spec.cjs cambiados. Cierre de P8.3 exclusivamente como auditoría; estados definitivos 171–176 hasta P8.6. No equiparar estructura y autenticación con validación semántica completa, ni descarga con custodia comprobada.

## 5. P8.4 — Recuperación transaccional y marcadores inconsistentes

Requisitos literales:

| Número | Requisito | Foco |
|---|---|---|
| 177 | Auditar la seguridad del mecanismo persistente de recuperación transaccional. | Evidencia previa E01/E03/C04, análisis de frontera entre almacenes, fallo después de escribir configuración y recuperación en reintento. |
| 178 | Rechazar marcadores inconsistentes o manipulados. | Contrastar rechazos previos con tipos atípicos y configuración no JSON; diagnóstico experimental conservador, no afirmar remediación en V2. |

### Reuso y modelo del mecanismo congelado

E01.2 y E03.1–4 ya verificaron marcador pendiente, rechazo de referencia/tipo incoherente, sustitución institucional con referencia consistente, guardas CAS y aborto atómico al escribir archivo y marcador en la misma transacción IndexedDB. C04 observó recuperación de configuración pendiente y revocación de pestañas. El borrado ficticio interrumpido y la recuperación tras fallo de limpieza ya se ensayaron; no repetir ni generalizar a limpieza real. F19, 107/118/119/120 y 139 siguen abiertas como puertas obligatorias. 117 V es auditoría anterior del marcador, no su corrección.

V2 crea archivo canónico cifrado y marcador `@restore-config` en una transacción IndexedDB; storageGet compara la referencia del marcador y el archivo actual y comprueba que config sea string o null. Después escribe/retira configuración en localStorage y elimina marcador en IndexedDB. Estas dos escrituras pertenecen a almacenes diferentes. Si la transacción IndexedDB aborta después de la operación de localStorage, la reversión de IndexedDB no revierte por sí misma dicha operación. Es un estado a caracterizar, no prueba de pérdida de todos los datos. El marcador legado no autentica por separado la configuración; comparar raw con contenedor cifrado no autentica contenido adicional. No sustituir o limpiar marcadores reales antes de preservar estados.

### Pruebas nuevas (pendientes de CI integrado)

- P8.4.1: preparar una transición de archivo y marcador con filas, fotografía, miniatura, revisiones, expediciones, foto retirada y configuración ficticias; inyectar aborto IndexedDB en la eliminación del marcador durante el arranque real, después de que el otro almacén se haya escrito. Verificar si archivo/marcador persisten, configuración cambió y acceso permanece bloqueado con mensaje de error; inyectar conflicto de configuración ficticio antes de segundo intento, observar si se sobreescribe; suprimir fallo y comprobar reapertura exacta del fixture y consumo del marcador. El mensaje «No se modificaron los datos» se contrasta explícitamente con el inventario, no se toma literalmente como garantía. No recrea corte eléctrico físico ni toca perfil habitual.
- P8.4.2: presencia real de 6 marcadores atípicos (false, 0, cadena vacía, null, true, array) en entorno descartable. Contrastar lectura y escritura de mismo contenedor, conservación o rechazo; retirar únicamente el marcador deliberadamente insertado por la prueba para volver a línea base. Después introducir una cadena institucional no JSON con referencia coincidente y observar recuperación anterior a autenticación, estado de parseo, lectura de filas y análisis de almacenamiento; se preserva el fixture anómalo durante el resto del ensayo. No limpiar datos reales.
- P8.4.3: `diagnostico-marcador-p84.js`, diagnóstico puro separado: 22 casos, presencia, tipos, claves de forma, referencia, borrado consistente/inconsistente, JSON y tipos de campos institucionales, límites provisionales y referencia coincidente con configuración distinta. Emite únicamente clasificación/código/applyAllowed=false, sin devolver contenedor, configuración ni secreto. No autentica marcador V2 ni los repara; tampoco permite aplicar si estructura y referencia parecen correctas. Una observación de ausencia real no autoriza sustitución. Smoke local exacto: 15 reject, 6 needs-review, 1 no-pending-marker, 0 applyAllowed, fuente intacta. Tamaño máximo analizado de configuración 1 MiB en caracteres de JavaScript únicamente como límite de diagnóstico de laboratorio, no tamaño productivo ni límite de archivo V2.

Ejecución prevista: 68 lógica + 144 formularios + 250 navegador/ensayos Playwright = 462. Node --check de módulo y suite, más smoke local de las 22 variantes satisfactorios; la inyección real simulada en Chromium y el conjunto integrado esperan CI. Si resultan contraejemplos, conservar evidencia y registrar B/P según literal en P8.6, no presentar PASS como reparación de V2.

### Propuesta de mejora separada (no integrada)

Preferir candidato que reúna estado canónico, configuración, inventario/manifestación de fotos y metadatos transaccionales bajo un estado autenticado y una sola decisión de commit. El candidato experimental E05 ya usa snapshot de seis dominios; E06 verifica procedencia y abortos/reapertura en prototipo aislado de cuatro dominios. Consultar sus límites antes de extrapolar. Para cualquier almacenamiento transitorio remanente: distinguir presencia real y tipo, validar esquema y asociación exacta del origen y destino, autenticar operación y configuración junto con referencia/revisión, exigir guardia de sesión/generación y diagnóstico de contenido, conservar estado y detenerse ante duda, no aplicar ni consumir automáticamente un marcador legado sin autenticación propia. Referencia coincidente y autenticación de un contenedor no son por sí solas evidencia de frescura (P7.5) o autorización de restauración. No sustituir V2 ni crear un nuevo protocolo de producción mediante este diagnóstico. No modificar los cinco candidatos congelados, datos reales, limpieza, correlativos, migración principal, fusión ni publicación.

Próxima P8.5: interrupción y concurrencia, tras comprobar P8.4.


### Resultado P8.4 contrastado con CI (23/12/2026)

Commit a0c3c47a499439475d28e21da6ab514760b0b910, [CI 51118559626](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51118559626), job 157857726387: success; 68 lógica + 144 formularios + 250 navegador/ensayos Playwright = **462/462**. P8.4.1–3 PASS (481/582/125 ms).
- P84_CROSS_STORE_RECOVERY: al abortar la transacción IndexedDB después de aplicar configuración, persisten marcador y archivo canónico; arranque bloqueado, aunque el mensaje afirma que no se modificaron datos. Se sobreescribe una configuración divergente en reintento; retirada del marcador en reintento sin fallo y reapertura exacta de filas, fotos y configuración. No es una transacción atómica entre ambos almacenes.
- P84_ATYPICAL_MARKERS: cuatro valores falsy presentes (false, 0, cadena vacía, null) fueron ignorados en lectura y escritura de mismo estado, conservando el marcador; true y array rechazados. Una cadena de configuración no JSON con referencia canónica coincidente fue aplicada antes de autenticación y se consumió el marcador. Filas legibles, análisis de almacenamiento rechazado.
- P84_ISOLATED_MARKER_DIAGNOSTIC: 22 casos, 15 reject, 6 needs-review, 1 ausencia; ninguna aplicación permitida, entrada inalterada. Sin integración. PASS acredita observaciones, no seguridad del marcador legado. Mantener 177/178 condicionados a resolución de hallazgos y dictamen P8.6.

## 6. P8.5 — Restauración repetida, concurrencia e interrupciones

| Número | Requisito literal |
|---|---|
| 179 | Comprobar recuperación repetida, concurrencia e interrupciones. |
| 180 | Garantizar que una restauración fallida no exponga datos ni destruya el archivo válido. |

### Pruebas nuevas y alcance

Se reutiliza prueba anterior de rechazo estructural y autorización previa (P8.3), recuperación entre almacenes (P8.4) y guardas anteriores E03/C04. Las dos pruebas nuevas invocan manejadores ordinarios con respaldos autenticados, en orígenes/perfiles descartables de CI, jamás sobre archivo parroquial habitual. No se usa una verificación simulada. Semilla y revisión concurrente se preparan con las funciones de persistencia; las interrupciones son inyecciones reproducibles, no cortes de suministro reales.

- P8.5.1 — PDOC entrante con dos fotografías vinculadas: descargar preventivo JSON del archivo vigente (partida, historial administrativo, foto/baja, miniatura y configuración), introducir fallo sintético desconocido en segunda escritura fotográfica tras primera etapa real. Contrastar inventario exacto del archivo válido, ausencia de marcador, conservación de una etapa cifrada y no exposición del dato fotográfico ni motivo en esa entrada o del mensaje privado de fallo en estado/consola/error. Reabrir, verificar de nuevo e intentar restaurar sin inyección: comprobar nuevo conjunto, filas, fotos, bajas y configuración exactas, legibilidad de ambas copias preventivas y conservación de residuos anteriores. No limpiar residuos; registrar que la etapa abandonada permanece y que la comprobación de cadenas no demuestra ausencia de datos en cualquier canal.
- P8.5.2 — Dos pestañas de mismo origen con JSON y PDOC diferentes, verificadas sobre el mismo vigente. Pausar A después de su etapa fotográfica real; B intenta restaurar y debe ser denegada antes de autorización o descarga por exclusión crítica. Después B realiza una revisión documental ficticia mediante persistRows (no interfaz de edición); al reanudar A debe rechazarse su snapshot obsoleto sin sobrescribir el ganador. B intenta con verificación antigua, debe denegarse antes de diálogo; reverifica, autoriza y restaura PDOC. Comparar el preventivo con el ganador concurrente, reapertura exacta de B, bloqueo de A y preservación de residuos cifrados. Inspeccionar ausencia de marcador pendiente tras éxito.

Ejecución prevista: 68 lógica + 144 formularios + 252 navegador/ensayos Playwright = 464. Sintaxis de las pruebas nuevas comprobada localmente; aún no contrastadas en CI. Los resultados satisfactorios tampoco resolverían automáticamente 177/178, la autenticidad/frescura V2, ni F19. La copia preventiva de CI no acredita custodia física por el titular. El diagnóstico de residuos no autoriza su limpieza. No activar correlativos, migración principal, fusión, publicación ni modificar recursos funcionales o candidatos congelados.

Próxima P8.6: contrastar CI de P8.5, actualizar matriz literal 161–180 y emitir dictamen condicionado de cierre, diferenciando evidencia, limitaciones y bloqueos reales antes de fase posterior.


### Resultado P8.5 contrastado con CI (23/12/2026)

Commit 77fe14eeee79b41c5a41a79ef84f0c96798dc4b4, [CI 51330862429](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51330862429), job 158577420511, success. Registros directos: 68 lógica + 144 formularios + 252 Playwright = **464/464**. P8.5.1/2 PASS (1.5/1.9 s).
- P85_FAILED_RESTORE_RETRY: primer elemento fotográfico preparado y segundo fallido; canónico, configuración y fotos previas exactos, etapa abandonada cifrada sin los dos marcadores examinados, error genérico sin mensaje privado sintético en estado/consola/error; reinicio conserva origen, preventivos exactos, reintento válido recupera entrante exacto, nuevo conjunto fotográfico, marcador ausente. Residuos previos y abandonados se conservan.
- P85_CONCURRENT_RESTORE: segunda operación crítica denegada antes de diálogos/descarga; revisión ordinaria concurrente de B mediante persistRows prevalece; A rechazada tras staging, verificación antigua de B rechazada antes de diálogos; reverificación y preventivo exacto del ganador, restauración de B exacta y bloqueo de A; marcador ausente y residuos conservados. No se acredita confidencialidad absoluta ni retorno atómico de configuración en fallos posteriores al commit (P8.4).
- Sólo perfiles Chromium descartables, archivos ficticios y fallos inyectados; no corte eléctrico real, no prueba física nueva, no limpieza. El PASS de caracterización no resuelve 178, 139/F19 o guardas anteriores. Se continúa a P8.6 exclusivamente documental.

## 7. P8.6 — Consolidación

Dictamen individual y condiciones de cierre en [cierre-fase-8.md](cierre-fase-8.md). La matriz literal aprobada permanece intacta; las clasificaciones se registran en el dictamen. No corresponde autorizar aplicación real ni iniciar fase 9 sin aceptación expresa del titular. 
