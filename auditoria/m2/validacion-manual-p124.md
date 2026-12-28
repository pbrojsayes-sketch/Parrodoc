# Consolidación de validación funcional manual — P12.4 (249)

Fecha local 28/12/2026, El Salvador. Rama rc1-m2-seguridad, corte f2718154f62380a5efaeffc650375eb7dc4417b1. Candidato funcional congelado V2 c22bebe5f57dd716e31cfc1e964ee11e71a47faf. Consolidación retrospectiva, no nueva campaña física. Fuentes: [protocolo-dispositivos.md](protocolo-dispositivos.md), [resultados-dispositivos.md](resultados-dispositivos.md), [cierre-fase-3.md](cierre-fase-3.md), [dictamen-C07-066.md](dictamen-C07-066.md), [fase-4.md](fase-4.md), [cierre-fase-4.md](cierre-fase-4.md), [cierre-fase-5.md](cierre-fase-5.md) y [e07-windows.md](e07-windows.md); dictámenes fases 6–11 y [matriz consolidada](matriz-consolidada-001-250.md). Las filas de F reproducen el resultado histórico definitivo en su alcance, no constituyen pruebas nuevas ni equivalen a requisitos independientes. Este cotejo consulta el registro de GitHub de capturas y declaraciones; salvo los archivos F17 recuperados y comprobados en §3, no constituye inspección directa nueva de capturas, PC, papel, memoria o perfiles. No se incorporan contraseñas, claves (incluidas las ficticias comunicadas en el diálogo histórico) ni archivos de respaldo al repositorio.

## 1. Entorno y procedencia

- Windows, 3–6/12/2026: Windows 11 declarado, Edge inicial y PWA instalada observada; versión Edge/compilación SO no registradas. Chrome 158.0.0.0 (agente de usuario en informes F17, no inventario independiente ni necesariamente aplicable a cada sesión); origen loopback 127.0.0.1:18765. Se registra cotejo original de cuatro blobs en captura. Continuidad en Chrome por restauración JSON F05 tras incidencia de acceso Edge; no afirma pérdida ni recuperación del almacenamiento Edge original. Datos ficticios y archivo habitual preservado según las ratificaciones pertinentes, no prueba forense. 
- Decisión del titular del 06/12: finalizada la campaña Windows funcional, Android F01–F19 no ejecutadas/fuera del alcance obligatorio por uso principal PC. No es PASS, FAIL ni N/A técnico; no acredita seguridad o funcionamiento ni siquiera para emergencia. F19 no es ejecutable en V2 por ausencia de la décima ruta sensible, no por elección de dispositivo. Antes de uso real móvil requerir ensayos autorizados con datos ficticios, incluidas compatibilidad, acceso, bloqueo y recuperación y sin presumir sincronización PC/móvil. No se exige repetir la campaña Windows para terminar esta auditoría.
- Fuentes de evidencia: C = constancia de captura histórica en registro; O = declaración/ratificación expresa del operador documentada; A = archivo original cotejado en esta intervención; L = laboratorio/CI, nunca sustituto de ejecución física. Un PASS respeta el alcance concreto observado/declarado, no certificación de seguridad universal. Las secciones históricas citadas se leen junto con sus resultados posteriores definitivos.

## 2. Índice individual de casos Windows de V2

| Caso | Requisitos según protocolo | Resultado | Procedencia y referencia en resultados-dispositivos.md | Límites de alcance / seguimiento |
|---|---|---|---|---|
| F01 | 051,052,057,061 | PASS | C+O: avance F01/F03 03/12, persistencia tras cierre y cierre por inspección complementaria 04/12; ocho controles técnicos, 50 partidas/fotos. IndexedDB almacén encrypted, iv/ct y @vault-v2 versión 2, Session Storage vacío. | Configuración institucional y fecha de respaldo legibles en Local Storage; captura de estructura no demuestra cifrado de todos los dominios, borrado seguro ni ausencia universal de secretos. |
| F02 | 062,063 | PASS | C+O: C06-FOTO-01, reapertura del perfil original, repetición F02 con rechazo de contraseñas, demoras progresivas, desbloqueo y foto conservada. | Fallo inicial de foto no reproducido, no resuelto causalmente ni corregido; sin cronometraje exacto. |
| F03 | 065,069 | PASS | O: F03 aprobada, 12/12 operaciones ordinarias online/offline sin reauth adicional; conteos de expedición en captura previa, una impresión física reportada. | Sin papel inspeccionado, no acredita todos los modelos ni independencia de operación sensible F19. |
| F04 | 069 | PASS | C+O: F04 aprobada, puerto 18765 sin escucha según captura y 9/9 controles, PWA instalada, red desconectada, creación, foto, expedición, cierre/reapertura y persistencia. | Declaración de desconexión, no captura de todas las solicitudes; no certificar todos los orígenes/protocolos. |
| F05 | 066–069,073 | PASS | O: respaldo verificado y F05 aprobada, 9/9 controles; cancelación, contraseña inválida y válida, ajuste final 10 min; respaldo JSON/PDOC offline. | No todas las categorías sensibles, autenticidad independiente de copias ni custodia externa universal. |
| F06 | 071,078 | PASS | O: F06 aprobada 8/8; borrador conservado al cancelar, descartado al confirmar bloqueo; reapertura y archivo intacto. | No demuestra eliminación física de memoria o guardas en todas las operaciones concurridas. |
| F07 | 072,073,078 | PASS | O: validación funcional previa + mediciones aprobadas 04/12: 120, 300 y 600 s nominales cronometrados por operador. | Sin trazas instrumentales o precisión subsegundo. |
| F08 | 074,075 | PASS | O: F08 aprobada 5/5; 45 s minimizado conserva sesión, 70 s exige desbloqueo, también tras reanudar suspensión; datos conservados. | No afirmar ejecución JS durante suspensión; alcance del retorno observado. |
| F09 | 054,076,077 | PASS | O: F09 aprobada 7/7; ocultación/limpieza de foto, historial, vista previa, búsqueda y corrección no guardada; reauth y datos archivados. | No análisis forense de disco/RAM/DOM oculto en carreras, no invalida P65/P72. |
| F10 | 064,068,080 | PASS | C+O: incidencia de acceso Edge, recuperación de continuidad JSON en Chrome 6/6 y F10 Chrome aprobada 7/7; bloqueo bidireccional, segundo plano y descarte remoto. | Perfil Edge no recuperado ni causa determinada; no identifica si se perdieron datos; preservación desde copia, no de cambios posteriores al respaldo. |
| F11 | 064,066–069,079 | PASS | C+O: incidencia dos pestañas/cambios sin archivar, aclaración de sincronización tras nuevas escrituras y corrección, cinco controles finales de cancelación y contraseña. | No se forzó carrera simultánea o escritura obsoleta en curso; no resuelve 064 P, R6-D ni 139 B. |
| F12 | 066–069 | PASS | O: F12 aprobada, 13/13 online y 14/14 offline; corrección, anulación, institución y CSV; cancelación, credencial inválida/válida, datos conservados. | No décima ruta F19 ni prueba de todos los fallos de transacción. No certificar Excel/Calc o archivos descargados claros. |
| F13 | 066,079 | PASS | O: F13 aprobada 12/12; generación/verificación JSON y PDOC, sentinela, cancelación, restauraciones, preventivos y acceso con fotos/expedición/historia/institución. | No atestación independiente de todas las copias ni integridad en todos los puntos de fallo. P84/178 no corregidos. |
| F14 | 066,080 | PASS | O: F14 aprobada 13/13; cambio maestro, preventivo y copia previa, bloqueo de ambas pestañas, anterior rechazada, nueva funciona y copias históricas con su credencial. | Ruta V2 de cambio, no reset con recuperación; respaldo previo no revocado. |
| F15 | 066,079,080 | PASS | O: F15 aprobada 11/11 en entorno desechable; cancelación, autenticación, respaldo preventivo externo, confirmación escrita, eliminación lógica persistente y habitual conservado. | No borrado físico/forense ni autorización de limpiar residuos reales. |
| F16 | 055,064,079 | PASS | O: revisión de procedencia reabrió caso por ausencia de declaración original recuperada, luego ratificación directa 04/12 de 9/9: dos pestañas, interrupciones efectivas respaldo/restauración por bloqueo, coherencia y conservación. | No nueva ejecución ni punto exacto de transacción; no generalizar a todas las carreras. Se preserva historial f9077da/ad6a42f. |
| F17 | 051–055,079 | PASS FUNCIONAL / DOCUMENTACIÓN PARCIAL | A+O+C: baseline 10/50 y verify JSON/PDOC 10 originales cotejados nuevamente aquí, cuatro backups cifrados: tamaño/hash; operador confirma 9 etapas (3 lotes, 6 restauraciones). Véase §3. | Cinco informes no localizados, discrepancia de guardas, medidas faltantes, residuos 23, persistencia no concedida. Sin capacidad máxima o restitución universal acreditadas. |
| F18 | 058 | PASS | O: F18 aprobada 8/8, consola vacía al acceso incorrecto y cancelar respaldo, nuevo acceso y 100 partidas conservadas. | Sin captura instrumental adicional, no avala todos los errores ni otros canales de exposición. |
| F19 | 059,066 | BLOQUEADO | L/documental: protocolo y C07, 9/10 categorías de reauth integradas; prototipo de regeneración separado; V3 no activada. | No ejecutable en V2; 066/091/096 B y 069 P. Requiere candidato autorizado integrado y prueba específica futura, no N/A. |

**Recuento Windows:** 17 PASS, 1 PASS funcional/documentación parcial, 1 bloqueada (19 casos); 18/18 casos ejecutables declarados satisfactorios en alcance funcional acordado, 17 PASS sin reserva de documentación F17, no 19/19 completos. Android: 19 no ejecutados (fuera de alcance), F19 además no ejecutable en V2. No sumar estos resultados al CI ni a 250 requisitos.

## 3. F17 — cotejo de los originales disponibles, sin descifrar

El 28/12 se materializaron los archivos aportados en la conversación, sólo en entorno temporal de auditoría, y se comprobaron tamaño, SHA-256 y campos JSON de los informes, no se descifraron respaldos ni se subieron al repositorio. Baseline 10 duplicado (dos archivos del mismo tamaño 2230 bytes y SHA-256 idéntico) no constituye dos pruebas. Cuatro informes únicos de nueve previstos: 2 baseline + 2 verify, y cuatro respaldos originales cifrados. Cinco informes pendientes: baseline 100, verify JSON/PDOC 50 y verify JSON/PDOC 100. Búsqueda histórica en Windows (06/12) y consulta nueva por títulos de dichos cinco informes entre archivos guardados: no se localizaron coincidencias del lote/etapa buscados; resultados aproximados remiten a los archivos 10/50 conocidos. No prueba inexistencia en otros dispositivos ni se fabrican informes.

| Original | Bytes | SHA-256 de archivo comprobado |
|---|---:|---|
| F17-10-baseline.json y F17-10-baseline(1).json (duplicados idénticos) | 2230 cada uno | c2c58c9ee4b5b706017d02623a2058fb9901e563767821715c61f64f4eb19756 |
| F17-50-baseline.json | 2233 | 3560d6a4b61c151039dbab5e12215c2e0ed8a31b9c48604aaac6d39b38b3632c |
| F17-10-verify-json-20261204-102330-428198.json | 704 | 2d0a327a7d0fb62dcd9eed431665d01c6821028b4b4bbbe3a74a26a0e0574ad2 |
| F17-10-verify-pdoc-20261204-103235-566593.json | 703 | 57bdc265422afb536e8bb81b42593e1305aee14c406e17587344a3b1cbc78327 |
| F17-10-20261204-100915-786407.json | 186067 | c7f3a63ed8d254abe28991dd60db79d63b043d38f8c3b905586a8d1f10f7158c |
| F17-10-20261204-100916-727410.pdoc | 187910 | e783c69ff45f94d8a4e94a06f21c1a035de29792695e1d425776222668036ed7 |
| F17-50-20261204-103542-865207.json | 928423 | 2201ad30b532f90ebe3be97945817478c1334de122513e69fd766be9acb7c08b |
| F17-50-20261204-103544-177372.pdoc | 937154 | f0d1ada2b003d0d7b062a189624e7e2cf47e904292d44037f9c5f1ad3261e54d |

Los 4/4 respaldos coinciden en tamaño y hash con sus propios baseline, no autenticidad independiente ni prueba de descifrado en este cotejo. Baseline: mismo candidato V2 y 10/50 partidas con 10/50 fotografías, indicador datos/configuración ficticios y una fotografía por partida. Verify JSON/PDOC 10: campos base/origin/target/browser iguales a baseline, observed coincide íntegramente con snapshot (incluye digest y conteos/indicadores), match=true y operator_declared_restoration=true; ambos MEASURED_NOT_CERTIFIED. No se volvió a calcular el digest de contenido descifrado; digest registrado 10 ba88a3496e4d9d42ca1cccb47734ff53ddf5a5ca1d61c5e0f4f6182110ad2779 y 50 e39c884ed1684cf511da3c49ce72c4dd130dff01f0c9068c35e66fe5c0085560.

| Medida | 10 | 50 | 100 |
|---|---|---|---|
| Partidas/fotos | 10/10 baseline | 50/50 baseline | 100/100 operador |
| Desbloqueo posterior | 0,176 s | 0,177 s | No documentado |
| Generar/guardar JSON; PDOC | 0,639; 0,532 s | 0,779; 0,610 s | No documentado |
| Verificación JSON; PDOC | 0,210; 0,439 s | 0,445; 0,215 s | No documentado |
| Restauración JSON; PDOC | ~2 s estimación (null en verify); 2 s consignados por operador en verify | ambas declaradas; tiempo no recuperado | 2 s y 2 s declarados |
| Residuos fotográficos / persistencia | 0 / no concedida | 23 / no concedida | No documentado |
| Restauración y conservación | Dos verify con coincidencia del snapshot | Declarada por operador | Declarada por operador |

La herramienta [f17-capacidad.py](f17-capacidad.py) líneas 117–129 impide avanzar sin baseline apropiado y ambos verify previos con resultados coincidentes. Declaración de etapas 50/100 y ausencia actual de cinco informes no están reconciliadas; no se invalida retrospectivamente declaración, no se reconoce evidencia objetiva faltante. 23 residuos no equivalen a 23 fotos activas perdidas; no se autoriza limpieza ni expulsión del almacenamiento. Persistencia no concedida no demuestra pérdida. No se acredita límite de capacidad, tamaño de lote 100, latencia ambiente real, compatibilidad de fotos antiguas con laboratorios. El ensayo CI F17 Windows headless de 10 registros verifica herramienta pero no las restauraciones manuales ni lotes físicos 50/100. E06.3 de capacidad sintética 50/100 en SQLite es otra prueba, no recupera informes F17. La decisión de cerrar fisicamente no elimina reservas ni requiere repetir ahora.

## 4. Campañas manuales de candidatos experimentales, separadas de F01–F19

### D07 (fase 4)

Candidato experimental 8734630c1a248d9fa9436d34af2022890b82df1b, Windows/Chrome 12–17/12, [protocolo](protocolo-d07-windows.md), [fase-4.md](fase-4.md) y [cierre-fase-4.md](cierre-fase-4.md) §§2,6. Ocho PASS de ocho en su alcance, no V2 integrado:

| Caso | Evidencia ratificada | Limitación |
|---|---|---|
| W01 | Inicio, archivo ficticio, acceso, bloqueo y rechazo de credencial errónea. | Captura y declaración, no versión exacta o bytes del PC. |
| W02 | 5/5: respaldo, alta/custodia, confirmación y reapertura con registros/foto. | Fallo inicial sin causa confirmada; la repetición no borra antecedente. |
| W03 | 6/6: cancelación, archivo equivocado, rechazo de contraseñas de respaldo no independientes, acceso e integridad. | Sin inspección independiente de respaldos. |
| W04 | 7/7: regeneración previa por pérdida de clave de prueba, restablecimiento, anterior rechazada/nueva funcional y conservación. | Clave inicial W02 perdida, no se probó rechazo retrospectivo. |
| W05 | 6/6: nueva regeneración, custodia, rechazo de clave inmediatamente anterior, desactivación, acceso, conservación. | No extrapolar revocación a copias históricas ni a clave inicial perdida. |
| W06 | 6/6: cambio maestro directo, anterior errónea, nueva válida, respaldo y datos conservados, campos vacíos. | No examen de memoria. |
| W07 | Restauración lógica ficticia en base independiente, acceso persistente, principal intacto según operador. | Captura de descarga y restauración, no comprobación independiente de bytes, no respaldo integral V3 ni lector V2 del formato. |
| W08 | Trabajo sin Internet con servidor local y página disponibles, cancelación, interrupción al minimizar y reapertura con datos. | No arranque sin servidor ni corte de energía; comprobación de conectividad declarada. |

Versiones exactas SO/Chrome y conservación del perfil habitual en D07 no ratificadas documentalmente de manera individual (cierre §6); no deducir del baseline F17 de otro entorno. No registrar ningún valor de credencial. Si una clave ficticia fue comunicada en el chat de ensayos, no se reproduce ni se autoriza reutilizarla para un archivo real. Los resultados de este laboratorio no levantan 066,091,096 o F19.

### E07 sobre E05 y capacidad E06 (fase 5)

Candidatos E05 38979b566b0098af346603c37979ed01e2ece8ba y E06 5822e49b06944eb75a6b5f989a4c815871c36b5d. [Cierre fase 5](cierre-fase-5.md) §2 prevalece sobre checklist histórico original [e07-windows.md](e07-windows.md). Campaña reducida 17–18/12 aceptada para evitar ensayos redundantes; **no afirmar 9/9**:

| Ensayo | Evidencia física / decisión | Límite |
|---|---|---|
| W01 | Pantalla del laboratorio E05 sin archivo ficticio. | Inicio visual; hash, versión y perfil del PC no ratificados individualmente. |
| W02 | Seis controles declarados de siete y reapertura con recuperación desactivada, resumen conservado. | No se individualizó el séptimo del primer reporte. |
| W03 | Cancelación, cinco controles de rechazo de copia previa y cancelación de confirmación. | Ratificación por mensajes, no examen externo de archivos. |
| W04 | Alta, custodia y acceso con recuperación activada. | Custodia declarada, no verificación del medio externo. |
| W05 | Reset desde bloqueo, cambio de contraseña y conservación. | No confundir con cambio maestro directo. |
| W06 | Renovación, rechazo de clave previa, aceptación de nueva vía reset. | No revoca respaldos históricos. |
| W07.1 | Interrupción observada ERR_CONNECTION_REFUSED; relanzado, desactivación y acceso con nueva contraseña. | Sin punto exacto de interrupción, no acredita corte eléctrico ni atomicidad; descarga/relectura no verificadas. |
| W07.2–.3 | No repetidas por decisión del operador. | Rechazo tras desactivar y cambio maestro directo en CI E05.8/E05.14, no prueba física nueva. |
| W08 reducido | Confirmación explícita de cuatro comprobaciones: bloqueo inactivo, ocultación del resumen, desbloqueo y conservación. | Espera indicada 2 min 10 s, sin medición independiente. Caducidad 60 s y visibilitychange sólo CI; offline opcional no confirmado. |
| W09 | No repetida por decisión del operador. | E06.3 CI 420/420 y herramienta 7/7 Node Linux; no Node/Windows ni rendimiento físico. |

E05/E06 son experimentos no integrados, no certifican el perfil habitual, recuperación productiva, fotos históricas completas, F19 ni uso real. Fases 6–11: sólo auditoría/regresión/fixtures, ninguna nueva ratificación física del titular; se reutiliza evidencia histórica por alcance. No convertir pruebas de caracterización en reparación.

## 5. Regresión, condiciones y dictamen individual 249

[CI #456](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52217911632), job 161476765663, intento concluido success, logs directos: 68 lógica, 144 formularios, 269 Playwright (5,7 min), **481/481**. Reitera P65/P72 bloqueo pendiente (lecturas internas y resultados ocultos), P84 restauración divergente/marcador y P112 índice de impresión invisible y PDF sin extracción textual. Node 22.23.5 y Chromium 141.0.7390.37: no acredita remediación del riesgo de herramientas P12.3. Cuatro blobs activos y matriz literal originales cotejados en corte f271815, sin alteraciones: index.html 9dcab42825ad59fa7fa519b482cb986fb1cffd48, sw.js 877d02af265a08be00c037a1c9096d33be94bc1b, manifest.webmanifest 1ccd9a9e9ea138071c3aeda76606fd41a6438ff1, icon.svg dc2784a2c0d850f92d5bdd69b926d15ecceb70cc; matriz-250.md blob 5f6769f06c6f4b946a8fe896a18888fd66a822d0. No representa inspección de instalación actual del titular.

**249 P (parcial):** el usuario ejecutó/ratificó campaña manual Windows en alcance aceptado (18 ejecutables), ahora consolidada y documentada; F17 aún parcial documental y F19 bloqueada, laboratorio separado y Android excluido. La decisión conservadora no rebaja los PASS y no exige repetir pruebas cerradas para terminar fase 12. Para promoción futura: recuperar informes F17 si aparecen, resolver discrepancia sin recrear históricos, preservar y reconciliar residuos, política de almacenamiento/capacidad, probar F19 sólo con candidato separado autorizado y rutas integradas, efectuar regresión manual específica de flujos modificados con datos ficticios; confirmar entorno/entrega/impresión real sólo si aplican y con decisión del titular. Las W omitidas no contabilizar como ejecutadas. No renunciar a protección por uso principal PC, no pasar Android a N/A, no certificar fuerza criptográfica ni protección de todos los escenarios. R11-A permanece y los otros riesgos se mantienen según [registro P12.3](registro-riesgos-p123.md).

Balance 001–250: 147 V / 87 P / 15 B / 1 pendiente (250); 242 permanece P hasta P12.5. No se modifica ningún dictamen 001–248 mediante esta intervención. 14 B técnicos/funcionales previos y 247 meta B. Se conserva literalmente la matriz fuente. P12.5 será el informe definitivo y recomendación de no promover el módulo mientras haya bloqueos, condiciones no satisfechas y falta de decisión expresa; el cierre de auditoría condicionado no equivale a aprobación de M2. Sin cambio funcional, datos reales, correlativos, integración de laboratorios, migración principal, fusión ni publicación.
