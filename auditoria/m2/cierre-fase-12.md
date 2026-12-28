# P12.5 — Informe definitivo y dictamen de cierre condicionado de la fase 12 / RC1 M2

Fecha local: 28/12/2026, El Salvador. Titular: responsable del proyecto ParroDoc. Rama rc1-m2-seguridad. Corte evaluado 907f18f9727422dc97c2dd10086a8d926b3b41ef. Candidato V2 congelado c22bebe5f57dd716e31cfc1e964ee11e71a47faf. Informe de auditoría técnica interna basado en evidencia versionada, automatizada y manual declarada/registrada; no es una certificación externa, dictamen jurídico ni autorización para tratar datos reales. La instrucción del titular «Próxima intervención: P12.5 — Cierre de la fase 12» autoriza esta intervención de auditoría, no permite anticipar su aceptación del dictamen ni aprobar integración, migración, publicación o uso real.

## 1. Conclusión ejecutiva

**Favorable a terminar las doce fases de auditoría en su alcance acordado y solicitar el cierre condicionado de fase 12. Desfavorable a aprobar el módulo 2 para promoción, activación, migración principal o producción.** Esta distinción es esencial: la auditoría ha evaluado los 250 requisitos, pero no ha demostrado el cumplimiento integral. La aprobación se pospone hasta resolver los bloqueos técnicos/funcionales obligatorios y los riesgos altos/críticos aplicables, controlar las demás reservas y obtener decisión expresa separada.

- [CI #457](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52331079192) concluida success, 481/481 pruebas (68 lógica, 144 formularios, 269 Playwright); no son 481 controles de seguridad únicos ni 481 requisitos. Los ensayos de caracterización siguen reproduciendo defectos, no reparándolos.
- **148 V / 87 P / 15 B / 0 sin dictamen**, total 250. 14 B técnicos/funcionales y 247 B como condición general de aprobación; no son 15 vulnerabilidades independientes. Los 85 parciales de 001–240 y 249/250 conservan condiciones y evidencia faltante. 242 pasa a V documental por asignación y cotejo de trazabilidad, no por desaparición de las brechas de evidencia.
- Windows: 17 PASS y F17 satisfactoria funcional/documentación parcial entre 18 ejecutables; F19 bloqueada. Android no ejecutado por alcance. D07 W01–W08 8/8 en laboratorio, E07 reducido, E06 sintético separado. No reiterar la campaña cerrada. No se han realizado nuevos ensayos manuales ni verificado el equipo actual del titular.
- No se acreditó un incidente real ni explotación de vulnerabilidad crítica sobre el archivo habitual; tampoco se certifica su ausencia. El programa no debe considerarse aprobado por los porcentajes o por CI verde.
- Se propone una etapa de remediación controlada, en candidato separado, con datos ficticios y puertas explícitas de salida. No se inicia aquí ni se cambia el candidato congelado.

## 2. Integridad y fuentes de trazabilidad

[Comparación candidato → corte](https://github.com/pbrojsayes-sketch/Parrodoc/compare/c22bebe5f57dd716e31cfc1e964ee11e71a47faf...907f18f9727422dc97c2dd10086a8d926b3b41ef): 193 commits por delante, 0 por detrás, 66 rutas cambiadas, sólo auditoría y dos workflows auxiliares históricos (rc1-m2-f17.yml añadido, rc1-m2-local-launcher.yml modificado). No cambios a recursos activos; no se modifica workflow en P12.5. Cotejo directo de árboles Git, mismo blob:

| Recurso | Blob Git |
|---|---|
| index.html | 9dcab42825ad59fa7fa519b482cb986fb1cffd48 |
| sw.js | 877d02af265a08be00c037a1c9096d33be94bc1b |
| manifest.webmanifest | 1ccd9a9e9ea138071c3aeda76606fd41a6438ff1 |
| icon.svg | dc2784a2c0d850f92d5bdd69b926d15ecceb70cc |
| auditoria/m2/matriz-250.md | 5f6769f06c6f4b946a8fe896a18888fd66a822d0 |

Matriz literal idéntica también al commit aprobado f440775d0b1f1b10239ae5511a4e5e028577b2ad (texto y blob cotejados); no se altera. Cotejo directo de recursos del laboratorio: D07 8734630c1a248d9fa9436d34af2022890b82df1b (6 rutas HTML/interfaz/respaldo/lanzador/custodia/prototipo); E05 38979b566b0098af346603c37979ed01e2ece8ba (5 rutas HTML/CSS/interfaz/núcleo/lanzador); E06 5822e49b06944eb75a6b5f989a4c815871c36b5d (2 rutas transacción/compatibilidad); P6.3 b7bc028b6d1d3655576ebbd13e42f8fafe5337c2 (validacion-foto-p63.js), P7.2 dd1742cee32288348737e7d048c91529b0d01c39 (diagnostico-documental-p72.js), P84 (diagnostico-marcador-p84.js, blob 463f1e77c8bb8d9bd83afd76f236effa37d31b02, coincidente con cierre fase 8). Sin cambios de recursos propios revisados. No equivale a comprobación de instalación del titular o de paquete entregable, autenticidad de datos o integridad forense.

**Cotejo individual final 242:** la [matriz consolidada](matriz-consolidada-001-250.md) contiene 250/250 IDs consecutivos y únicos (001–250), 250/250 literales idénticos a la fuente aprobada, 250/250 métodos y campos de evidencia/faltante no vacíos. Cada literal indica el resultado esperado normativo: no se sustituye por observación ni se afirma evidencia completa. Se recuperaron los 11 blobs históricos referenciados en los encabezados de la matriz, se leyeron las filas y se contrastó el estado normalizado (V, P, B) de las 240 filas 001–240: **240/240 coincidencias**, también 220/220 textos literales 021–240 en fuentes históricas que los contienen (001–020 texto de la matriz literal, método y estado de fase-1). No se revisa de nuevo cada ejecución histórica desde cero ni se inventa evidencia. Fuentes directas fijadas:

| Rango | Documento de dictamen originario | Blob |
|---|---|---|
| 001–020 | [fase-1.md](fase-1.md) | e4b49f69a00b9491832fc58906a837ba00951229 |
| 021–050 | [cierre-fase-2.md](cierre-fase-2.md) | 360c67064fa75c1a3a66211a79bd473366abdeae |
| 051–080 | [matriz-consolidada-051-080.md](matriz-consolidada-051-080.md) | 09f413ac0b03b385e13188769b8a86125d6ff811 |
| 081–100 | [cierre-fase-4.md](cierre-fase-4.md) | 2fc34873cf60f339c11ea77f14822957ddd73859 |
| 101–120 | [cierre-fase-5.md](cierre-fase-5.md) | 954b8a8af0a3e524270076e8c864e07b40079d21 |
| 121–140 | [cierre-fase-6.md](cierre-fase-6.md) | 12f37e4a98152bb7a2264a05c0cd76a90b76d01c |
| 141–160 | [cierre-fase-7.md](cierre-fase-7.md) | 8885cb089d233159539c2cc7d0446cf735a235e7 |
| 161–180 | [cierre-fase-8.md](cierre-fase-8.md) | bbbb08b465e7dd3c61d8fee0490f89ffec7a78b7 |
| 181–200 | [cierre-fase-9.md](cierre-fase-9.md) | ef40a87c489852243f090a0706e864330c9fa30e |
| 201–220 | [cierre-fase-10.md](cierre-fase-10.md) | af1526c5a95b6f8ed67d10a9f7155c4d0febdf99 |
| 221–240 | [cierre-fase-11.md](cierre-fase-11.md) | 694560136b888e4bc5d6ce037b7e402fa38b5b7a |
| 241–250 | [fase-12.md](fase-12.md) y este dictamen | P12.1–P12.5; evidencia específica por fila |

Los enlaces relativos apuntan al documento de trabajo; SHA identifica exactamente el blob del dictamen de origen incluso si la versión de trabajo contiene apéndices posteriores de aceptación. Cotejo histórico no reabre ni reevalúa estados 001–240. En P12.5 se modifican sólo filas 242 y 250 de matriz consolidada y se amplía la cabecera. 242 V documental por la **asignación** comprobada de literal normativo, método, estado y referencia individual disponible/requerida, incluyendo las carencias expresas; no se acredita material que falta. 250 P: informe definitivo y evaluación emitidos, no procede solicitar aprobación positiva de M2 mientras condiciones no satisfechas; se solicita en cambio aceptación expresa del cierre condicionado de auditoría. La ratificación del titular no se presume ni permitirá transformar 250 en aprobación integral automáticamente.

## 3. Dictamen cuantitativo por fase

| Fase | Rango | V | P | B | Total |
|---|---|---:|---:|---:|---:|
| 1 | 001–020 | 18 | 2 | 0 | 20 |
| 2 | 021–050 | 22 | 8 | 0 | 30 |
| 3 | 051–080 | 20 | 9 | 1 | 30 |
| 4 | 081–100 | 10 | 8 | 2 | 20 |
| 5 | 101–120 | 13 | 3 | 4 | 20 |
| 6 | 121–140 | 6 | 9 | 5 | 20 |
| 7 | 141–160 | 6 | 14 | 0 | 20 |
| 8 | 161–180 | 14 | 5 | 1 | 20 |
| 9 | 181–200 | 12 | 8 | 0 | 20 |
| 10 | 201–220 | 9 | 11 | 0 | 20 |
| 11 | 221–240 | 11 | 8 | 1 | 20 |
| 12 | 241–250 | 7 | 2 | 1 | 10 |
| **Total** | **001–250** | **148** | **87** | **15** | **250** |

V 59,2%, P 34,8%, B 6,0% como distribución de estados, jamás porcentaje de seguridad, nivel de madurez o probabilidad de riesgo. Cero filas pendientes de clasificación no significa cero requisitos pendientes de cumplimiento; en particular 87+15=102 no verificados plenamente. De los históricos 001–240: 141 V/85 P/14 B. Las categorías son exclusivas.

| Requisito | Resultado final de fase 12 | Evidencia y condición |
|---|---|---|
| 241 | V documental | Matriz literal versionada idéntica; §2, P12.1. |
| 242 | V documental | Métodos, resultados normativos y trazabilidad individual asignados; §2 cotejo 240/240 históricos, 250/250 literales, 250/250 campos. |
| 243 | V prueba | Inventario M1 254 y CI actual 481, adaptaciones justificadas, originales trazables. |
| 244 | V prueba | 227 casos añadidos específicos/mixtos; 165 seguridad.spec y 62 experimentales, no todas las funciones integradas. |
| 245 | V prueba | Chromium GitHub Actions, logs y versiones, alcance CI. |
| 246 | V prueba | Negativas, manipulación, concurrencia e interrupciones ejecutadas, caracterizaciones preservadas. |
| 247 | **B** | No se ha corregido el conjunto de riesgos conocidos aplicables ni acreditado condiciones de promoción. |
| 248 | V documental | Riesgos, severidades cualitativas, límites/exclusiones y criterios identificados. |
| 249 | P | Campaña Windows ejecutada y ratificada, F17 parcial documental y F19 bloqueada; laboratorios separados y Android excluido. |
| 250 | P | Informe definitivo y evaluación emitidos; aceptación del cierre documental pendiente; no solicitar aprobación integral positiva con puertas incumplidas. |

## 4. Evidencia automatizada y manual

### 4.1. Automatizada: última ejecución verificada

CI #457, ID 52331079192, job 161850033130, sobre 907f18f, success (logs directos). 68 lógica + 144 formularios + 269 Playwright = **481/481**; Playwright 5,9 min. Node 22.23.5, Chromium 141.0.7390.37, Playwright 1.56.1. [CI #454](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52051818734) cotejada con [CI #70](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/46910031234) 254/254 (68+144+42); [inventario-regresion-p122.md](inventario-regresion-p122.md) reconcilia 68 rótulos, los 144 formularios derivados de la fuente idéntica, los 42 pares de ruta/título preservados y 227 adicionales. No contar regresiones repetidas, controles internos o el CI auxiliar de F17 como nuevos casos. Conservación de pruebas no certifica código M1 y M2 equivalente ni garantiza seguridad integral. Los errores históricos de selectores/timeout y rectificaciones permanecen en cierres, no se ocultan por resultado reciente positivo.

Hallazgos que CI457 vuelve a **caracterizar**:

| Marcador/área | Observación de logs | Dictamen |
|---|---|---|
| P65_PENDING_LOCK_CHARACTERIZATION y P72_PENDING_ADMIN_CHARACTERIZATION | Sesión denegada y editor oculto/cerrado, pero lecturas internas aceptadas/índice y resultados ocultos repoblados antes del bloqueo final. | 139 B; ocultación visual y limpieza final no equivalen a frontera de lectura inmediata. |
| P84_CROSS_STORE_RECOVERY / P84_ATYPICAL_MARKERS | Configuración aplicada pese a aborto y marcador retenido; mensaje afirma no cambios; cuatro marcadores presentes falsy aceptados/ignorados, configuración no JSON aplicada antes de autenticación en otro caso. | 178 B y riesgos 107/118–120/180; no afirmar pérdida de archivo real. |
| P105_OFFLINE_ISOLATION | Corte transporte servidor, recarga caché, escritura foto y reconexión; igualdad estado cifrado y recursos; 12 observaciones HTTP, 8 worker, 4 sondas calibradas, 0 inesperadas/bloqueadas/WebSocket. | Verificado en el recorrido delimitado; no prueba exhaustiva de todos los protocolos/extensiones/SO, ni actualización funcional real. |
| P112_CSV_BYTES | Dos rutas, 5 filas por ruta, 26 casos aislados, BOM y celdas exactas, prefijos neutralizados, 2 avisos y 2 reauth, payload intacto. | No ejecución de hoja de cálculo real; no certificar Excel u otros clientes. |
| P112_DA_PRINT_LIMITATION / P112_PRINT_BOUNDARY | Ancestro form oculto: índice no visible/imprimible; PDF generado pero texto no extraído (herramienta ausente); limpieza y revocación ensayadas con fixture. | R11-A condición adicional de promoción. No equivale a salida legible, 24 impresiones/papel real ni protección de cola de SO. |

Versiones de Node/Chromium siguen siendo las observadas en P12.3 y #456, por lo que no se acredita corrección del riesgo de herramientas. La revisión selectiva de fuentes y avisos quedó fijada en [registro-riesgos-p123.md](registro-riesgos-p123.md) §4 (incluye avisos 09/12/2026 de Node y actualizaciones Chromium de octubre 2025 y límites de comparabilidad). No se repite búsqueda de avisos en esta intervención documental; una evaluación actualizada de aplicabilidad/versiones y artefactos es puerta obligatoria de remediación. No atribuir esos avisos al V2 desplegado o al Windows del titular sin comprobación específica.

### 4.2. Manual

[validacion-manual-p124.md](validacion-manual-p124.md), [resultados-dispositivos.md](resultados-dispositivos.md) y [cierre-fase-3.md](cierre-fase-3.md): 17 PASS, F17 PASS funcional/documentación parcial y F19 BLOQUEADO. Ratificaciones del titular, no nuevas pruebas en su PC. F17: cuatro informes únicos de nueve y cuatro copias cifradas cotejadas byte-count/SHA-256 contra baseline 10/50; verify JSON/PDOC 10 con snapshot coincidente. No descifrado nuevo. Cinco informes no localizados (baseline 100, verify JSON/PDOC 50 y 100), discrepancia de guardas, 23 residuos (no 23 fotos activas perdidas), persistencia no concedida; lote 100 y restauraciones según declaración, no nueva medición. Fallo inicial foto no reproducido, Edge no recuperado (continuidad Chrome desde respaldo), F11 sin carrera simultánea forzada, F16 ratificación directa posterior sin trazas instrumentales. Android fuera de alcance por decisión del titular, no N/A ni acreditación de uso de emergencia. D07 8/8 y E07 reducido no justifican F19 ni integración V3. No repetir campaña general por defecto; cualquier nueva prueba indispensable debe asociarse a modificación/brecha y contar con autorización y datos ficticios. No copiar secretos ni respaldos aportados al repositorio.

## 5. Condiciones de aprobación y riesgos

| Puerta | Resultado al cierre | Razón |
|---|---|---|
| Trazabilidad y literal, 241–242 | Satisfecha documentalmente | 250 filas; 11 fuentes históricas, 240 estados cotejados. |
| Regresión 243–246 | Satisfecha en alcance ensayado | CI457 verde, 254 originales reconciliadas, negativas registradas. No equivale a reparación. |
| Eliminación de bloqueos técnicos/funcionales | **No satisfecha** | 14 B, R11-A adicional; laboratorios sin integrar. |
| Resolución de riesgos altos/críticos aplicables, 247 | **No satisfecha** | No remediados hallazgos ni revisión de aplicabilidad/cadena de suministro completa. |
| Documentación de reservas, 248 | Satisfecha documentalmente | Registro riesgos y criterios de salida trazables. No excepción general concedida. |
| Validación manual 249 | Parcial | F17/F19 y alcance de entorno, Android excluido; sin nueva campaña. |
| Entrega segura/custodia/entorno e institución | No acreditada integralmente | Dependencias/huellas, artefacto real, SW/CSP, impresión, configuración, política de uso y copias externas reales pendientes. No publicar ni certificar marco normativo. |
| Informe y aprobación expresa 250 | Parcial | Informe emitido, no aprobación procedente, decisión del titular pendiente. |

### 5.1. Bloqueos individuales que impiden promoción

Detalle de evidencia/severidad y criterio de salida en [registro-riesgos-p123.md](registro-riesgos-p123.md) §2. Impacto cualitativo no CVSS ni demostración de incidente real. Se requiere resolver los 14 requisitos obligatorios y verificar riesgos altos/críticos aplicables antes de levantar 247; R11-A es condición separada, no nueva fila B.

| ID | Núcleo del bloqueo | Evidencia de salida indispensable |
|---|---|---|
| 066 | Reautenticación incompleta 9/10 categorías | Décima ruta integrada y guardas de las diez; cancelación, caducidad, revocación, F19. |
| 091 | Alta opcional de recuperación ausente de V2 | Generación/custodia opcional integrada y secreta, preservación y prueba de acceso. |
| 096 | Reset por clave de recuperación ausente de V2 | Reset desde bloqueo, credenciales válidas/incorrectas, nueva contraseña y conservación. |
| 107 | Metadatos/configuración legibles | Inventario/dominios sensibles autenticados y cifrados, diagnóstico sin destrucción. |
| 118 | Migración institucional no integrada | Transacción verificable y reversible sobre fixtures, fuente preservada. |
| 119 | Residuos exclusivos no cubiertos por respaldo activo | Reconciliación, copia recuperable exacta, procedencia y disposición autorizada; no limpieza automática. |
| 120 | Manipulación local de configuración aceptada | Autenticar estado/configuración/revisión, detener sin cambios ante inconsistencias. |
| 124 | Validación insuficiente firma/MIME | Validar estructura/decodificación/tamaño/asociación en todas entradas y no aplicar lotes inválidos. |
| 125 | Imagen ilegible admitida en respaldo autenticado | Validación semántica integrada JSON/PDOC y conservación de originales anómalos. |
| 127 | Miniatura antigua auténtica puede reaparecer | Vincular derivado a versión/conjunto auténtico, rechazo de replay y reconstrucción fiel. |
| 130 | Compatibilidad fotográfica histórica sin acreditar | Contrato de lectura/procedencia, pruebas de formato/capacidad y conservación de anomalías. |
| 139 | Lecturas internas durante bloqueo pendiente | Revocación inmediata de lecturas/callbacks y resultados, aun con transacción pendiente, sin destruir estado válido. |
| 178 | Marcador/recuperación persistente inconsistente | Autenticación antes de aplicar, atomicidad y mensaje fiel, fallos y reintentos, conservar fuente. |
| 236 | Historial técnico local protegido inexistente | Registro mínimo protegido, sin secretos/datos sacramentales, límites de retención/rollback/reloj. |
| 247 | Condición meta de resolución | Evidencia de salida de todos los bloqueos y riesgo alto/crítico aplicable, sin dispensar por CI verde. |

R11-A: índice de documentos no visible/imprimible en V2; resolver salida real verificable en entorno de pruebas, coherencia UI/PDF y sin falsas afirmaciones de que un PDF generado es ya correcto. No se agrega un decimosexto B.

### 5.2. Parciales y reservas

P12.3 inventarió 86 P (G01–G13). P12.5 cierra exclusivamente G13 (242 documental V), incorpora G14 (249, validación manual parcial, §4.2) y G15 (250, decisión de módulo pendiente/condicionada, §§5/7). G01–G12 cubren exactamente 85 P históricos; 249 y 250 completan las 87 filas P actuales. Cotejo en memoria de IDs sin duplicados y coincidencia exacta con matriz. Las condiciones G01–G12 permanecen: inventario/KDF, criptografía/compatibilidad, sesión/guardas, recuperación, persistencia, metadatos, integridad documental, panel y custodia, CSP/recaptura/impresión, cadena de suministro, SW/actualizaciones. No certificar borrado físico, seguridad de memoria, identidad de personas, ausencia de replay integral, cumplimiento de leyes o políticas institucionales, compatibilidad universal de dispositivos/formatos, protección de copias externas o instalación habitual. Ningún P queda resuelto por priorización media o aceptación genérica. Al decidir promoción, cada P obligatorio necesita verificación; sólo limitaciones compatibles con requisito/nivel de protección y riesgo pueden aceptarse explícitamente con razón verificable.

## 6. Siguiente etapa — plan propuesto de remediación controlada (no iniciado)

Prioridades basadas en preservación, confidencialidad, integridad, continuidad y trazabilidad. Preparación y arquitectura deben preceder a incorporar funciones ausentes. No se fija fecha ni esfuerzo sin diagnóstico autorizado; identificadores R01–R06 son hitos de ingeniería, no correlativos parroquiales. No crear rama, instalar herramientas, modificar archivo del usuario o integrar funciones antes de la autorización separada. Se recomienda:

| Intervención propuesta | Alcance y dependencias | Criterio para terminar |
|---|---|---|
| R01 — Preservación y preparación | Definir candidato de remediación separado (base V2 congelada), inventario resuelto de herramientas y entorno, alcance/supuestos, fixture y recuperación sin datos reales. G01/G11, cadena de suministro, fuente literal, plan de versión/huellas y reversión. | Plan y referencias exactas autorizadas, CI de control y baseline preservados, versiones parcheadas evaluadas y fijadas antes de desarrollo, no tocar V2 original ni main. No limpieza de residuos. |
| R02 — Sesión, persistencia e integridad | 139, 178, 120, 107, 118, 119; G02/03/05. Frontera inmediata de sesión, diseño de estado autenticado/marker y conservación de residuos. | Ensayos diferenciales muestran rechazo consistente de lecturas revocadas/repoblación y marcadores dudosos, estado/reintentos/rollback y copia preventiva preservados; no mutación silenciosa ni mensaje falso. |
| R03 — Fotografías y semántica | 124/125/127/130; G06/07; fotos válidas/inválidas, compatibilidad JSON/PDOC, modelos e históricos. | Validar ingreso/lectura/derivados, procedencia y conservación exacta sin invalidar históricos a ciegas, diagnóstico no destructivo, evidencia de formato/capacidad. |
| R04 — Recuperación y operaciones sensibles | 066/091/096; G04, F19. Candidato separado con guardas previas, recuperación opcional, generaciones/custodia, revocación y límites de copias. | Integración revisada, las diez categorías probadas; F19 y flujos afectados ratificados cuando sea imprescindible, rechazo/error/cancelación/desbloqueo/offline, preservación y restauración real de fixtures. No clave universal ni secreto enviado. |
| R05 — Historial, salidas y entrega | 236, R11-A, G08–G12; auditoría técnica protegida, panel veraz, índice/impresión, CSP/SW y copia/entrega. | Registro mínimo, pruebas de visibilidad/fidelidad de PDF/índice, avisos y CSV, límites de papel, actualización funcional en fixture aislado, compatibilidad y artefacto verificado. |
| R06 — Dictamen de promoción | Cotejo individual B/P, revisión de riesgo alto/crítico aplicable, regresión original más ensayos de reparación, validación específica únicamente de cambios, revisión del entorno final, decisiones institucionales. | 247 satisfecho con evidencia; pendientes obligatorios resueltos, excepciones admisibles justificadas y aceptadas; decisión expresa de aprobación de M2. Si subsiste un bloqueo o condición imprescindible, no promover. |

Cada intervención debe producir evidencia verificable por requisito (versión exacta, método, salida, límite, decisión), preservar evidencia contradictoria/histórica y sólo reemplazar aserciones de caracterización por aserciones de comportamiento correcto después de demostrar la reparación. No reducir controles para lograr una ejecución verde. Mantener 254 pruebas originales justificadas y todas las regresiones pertinentes; revisión de herramientas y pruebas negativas nuevas por cambios reales. No repetir los casos Windows cerrados sin necesidad específica. El eventual candidato separado no autoriza migración principal y su promoción es decisión independiente. No implementar correlativos, integrar laboratorios de forma automática, fusionar main, publicar releases ni usar datos reales. Ni las instrucciones de recuperación ni credenciales ficticias compartidas en pruebas deben reutilizarse en archivo real.

## 7. Dictamen y solicitud expresa

- **Fase 12:** cinco intervenciones completadas como auditoría (P12.1–P12.5), 250 requisitos con dictamen. Cierre **condicionado propuesto** y a la espera de aceptación del titular. No falta otra campaña física para cerrar esta etapa.
- **RC1 M2:** **NO APROBADO PARA PROMOCIÓN / PRODUCCIÓN**. Conservar congelado V2. Este dictamen no veta el desarrollo experimental futuro bajo autorización, ni afirma que los flujos coincidentes no funcionen.
- **250 P:** se completa informe y contraste de condiciones; se difiere solicitud/obtención de aprobación integral positiva porque no se cumplen los requisitos. Se solicita decisión expresa del cierre de auditoría, no aprobación del módulo. Registrar el pronunciamiento real posterior sin anticiparlo. Aceptar cierre condicionado no levanta 247 ni los otros B/P, no activa R01 por sí solo si el titular no lo autoriza.
- Recomendación al titular: «Acepto el cierre condicionado de la fase 12 y de la auditoría del módulo 2, sin aprobar su promoción ni autorizar la migración, fusión o publicación. Autorizo iniciar R01 — Preparación de la remediación controlada, manteniendo intacto el candidato congelado y usando únicamente datos ficticios.» Puede aceptar sólo el cierre y decidir después la siguiente etapa. No se presume aceptación.

P12.5 no realiza cambios de código funcional, no genera correlativos, no migra, no fusiona, no publica, no activa laboratorios, no trata datos reales. Commit exclusivamente documental en rc1-m2-seguridad. La regresión que dispare este commit no se acredita hasta consultar su resultado. La evidencia de cierre es CI457 y los registros enumerados, no una ejecución anticipada. 


## 8. Aceptación expresa del titular y autorización de preparación R01

28/12/2026, El Salvador. El titular declara expresamente: «Acepto el cierre condicionado de la fase 12 y de la auditoría del módulo 2. Autorizo iniciar R01 — Preparación de la remediación controlada, manteniendo intacto el candidato congelado, sin migración principal, correlativos, fusión ni publicación.»

Se registra **cierre condicionado de la fase 12 y de la auditoría aceptado**. No equivale a aprobación integral del módulo 2, ni modifica el dictamen 148 V / 87 P / 15 B (250 P sigue sin aprobación integral procedente; ya existe aceptación del cierre de auditoría). No se levanta 247 ni otros requisitos, no se modifica V2 congelado ni se autoriza intervenir datos reales. El titular autoriza exclusivamente abrir R01 de preparación (candidato separado, referencias, herramientas de pruebas y criterios de control), no implementación R02–R06 ni migración principal, correlativos, fusión o publicación. 

[CI #458](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/52338273089), commit 5815f7b1486e0022cea72c18b3febb594bc0a000, job 161874627391, success: logs directos 68 lógica + 144 formularios + 269 Playwright = **481/481** (Playwright 4,9 min). Persiste caracterización P65/P84/P112; mismo Node 22.23.5/Chromium 141.0.7390.37, no corrección acreditada. Este apéndice es exclusivamente documental; el candidato permanece congelado. Nueva rama de preparación propuesta: `rc1-m2-remediacion`, iniciada desde este cierre de auditoría aceptado, no desde main. Toda modificación futura se separará de la rama de auditoría, manteniendo fuente literal y evidencias.
