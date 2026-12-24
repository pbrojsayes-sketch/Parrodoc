# Fase 9 — Seguridad frente a inyección de contenido y política CSP (RC1 M2)

Fecha local de apertura: 23/12/2026, El Salvador. Rama rc1-m2-seguridad; corte exacto 5fd5216f1d424dab8e9e189bb7c7de0f311747a6. Aceptación del titular registrada en cierre-fase-8.md. Regresión del cierre previo [CI 51472290161](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51472290161), job 159064218686: success, 464/464 (68 lógica + 144 formularios + 252 Playwright). Se conservan 69 V / 48 P / 13 B de 051–180; bloqueos 066,091,096,107,118,119,120,124,125,127,130,139,178; 069 P, F19 bloqueada. Matriz literal intacta; 181–200 se dictaminarán individualmente en P9.6, no por presencia de pruebas. Sin integración o modificación de candidatos congelados ni promoción, migración, limpieza, correlativos, fusión o publicación.

| Intervención | Requisitos | Alcance |
|---|---|---|
| P9.1 | 181–184 | Inventario estático, clasificación de usos y atributos. |
| P9.2 | 185–188 | Caracteres especiales y pruebas focalizadas de etiquetas, eventos, protocolos en perfiles descartables. |
| P9.3 | 189–190 | Contenido sintético en respaldos, vistas, búsquedas y documentos. |
| P9.4 | 191–197 | Diseño de CSP experimental separada: scripts, conexiones, contenido incrustado, inline, formularios y marcos. |
| P9.5 | 198–200 | Compatibilidad y límites de entornos de entrega. |
| P9.6 | 181–200 | Dictamen individual, congelamientos y recomendación siguiente. |

## 1. P9.1 — Inventario estático reproducible

| Nº | Requisito literal | Alcance |
|---|---|---|
| 181 | Auditar todos los usos de innerHTML. | Referencias y lectura/escritura; separar navegador y pruebas. |
| 182 | Auditar todos los usos de insertAdjacentHTML. | Búsqueda léxica de referencias y mecanismos alternativos. |
| 183 | Auditar los usos de eval, Function y mecanismos equivalentes. | App, laboratorios, pruebas Node y CI; distinguir temporizadores callback frente a evaluación de cadenas. |
| 184 | Revisar la construcción dinámica de elementos y atributos. | Etiquetas, textos, propiedades de URL, atributos/estilos, selectores, eventos, copias históricas y límites. |

### 1.1 Método y alcance comprobados

Árbol Git recursivo no truncado del corte exacto. Se inspeccionaron los 40 blobs de recursos con extensiones js/cjs/html/py/ps1/svg/css/webmanifest/yml: cuatro V2, 17 laboratorios/diagnósticos, 16 pruebas/utilidades y tres workflows. Todos obtenidos por GitHub a ese commit y verificados localmente mediante SHA-1 de blob Git (40/40), no sólo nombres de ficheros. Markdown de auditoría no es código ejecutable y se excluye de conteos. Ningún acceso a almacenamiento o perfil parroquial. El inventario es léxico, localiza coincidencias en línea y columna 1-based UTF-16 (archivo HTML muy compacto); incluye cadenas, comentarios y fixtures cuando coinciden. No es AST, no demuestra alcanzabilidad, ausencia de llamadas construidas por concatenación/reflexión, comportamiento en todos los navegadores ni ausencia universal de inyección. Se contrastaron manualmente las referencias de mayor riesgo y los flujos listados.

- inventario-superficies-p91.cjs: script Node de sólo lectura con lista de rutas/blobs fijados, verifica integridad antes de escanear; no usa eval, Function ni navegador, sólo produce JSON por stdout. No incorpora dependencias ni carga la aplicación.
- inventario-superficies-p91.json: recuentos por ruta y ubicación de coincidencias sensibles sin devolver textos de documentos o credenciales. Reproducible sobre checkout del corte indicado con el script disponible y raíz del checkout como argumento. No se recalculará un hash para ocultar una alteración posterior.
- Ejecución local Node v24.24.0: node --check satisfactorio, dos ejecuciones de inventario idénticas byte a byte, aserciones 40 blobs, 2 referencias innerHTML V2, 0 insertAdjacentHTML/Function V2, 97 createElement V2 y 10 Function totales satisfactorias. HTMLParser estándar Python confirmó un script en línea y un atributo onclick V2, dos scripts externos locales E05 y cinco D07, cero atributos de evento en los dos HTML de laboratorio. No confundir eventProperty léxico con handlers HTML estáticos. No se añadieron ensayos de navegador ni se alteraron suites/CI; se mantiene la regresión de 464. El CI del commit de auditoría quedará pendiente hasta verificar logs.

### 1.2 Resultados de 181–183

| Referencia | V2 (4 recursos) | Laboratorios (17) | Pruebas/utilidades (16) | CI (3) |
|---|---:|---:|---:|---:|
| innerHTML | 2 | 0 | 1 | 0 |
| insertAdjacentHTML | 0 | 0 | 0 | 0 |
| outerHTML, DOMParser, parseFromString, createContextualFragment, document.write/writeln, setHTML/Unsafe, parseHTMLUnsafe | 0 | 0 | 0 | 0 |
| eval, execScript | 0 | 0 | 0 | 0 |
| Function | 0 | 0 | 10 | 0 |
| import dinámico, importScripts, Worker/SharedWorker, WebAssembly | 0 | 0 | 0 | 0 |
| setTimeout/setInterval | 5 | 6 | 24 | 0 |

- V2 index.html L228 c138/c264 (ubicación del token innerHTML): ambas son **lecturas** del DOM de paper: conservar serialización de vista previa, regenerarla y comparar antes de autorizar expedición. No asigna HTML al elemento. Después serializa mediante issueTree e inserta nodos mediante issueNode. No se ha observado escritura innerHTML en los 40 recursos del corte. La lectura serializada permanece temporalmente en memoria y el control de seguridad de sesión sigue condicionado por 139.
- auditoria/documentos.spec.cjs L18: lee p.innerHTML como evidencia de prueba, no inyecta markup. L5 obtiene fixtures con new Function a partir de código versionado. auditoria/formularios.cjs L5/L7 extraen funciones y definiciones de index.html para sintaxis/validación; auditoria/pruebas-rc1-m1.cjs L7/8/14/21/24/26/28 usa new Function sobre código versionado en Node (sintaxis, modelos, normalización, CSV, validadores). Los diez son código de pruebas, no evaluación del contenido de respaldos en V2 ni dependencia de unsafe-eval en la aplicación. Mantenerlos aislados de datos externos y aplicar la frontera de confianza del CI; no inferir confianza del código sólo por ser local.
- V2 L12,67,211,341: cuatro setTimeout sobre funciones (revocar URLs locales), un setInterval(idleCheck,1000) (bloqueo). Los seis de laboratorios D04, D07, E05 usan callbacks de sesión, custodia y caducidad. Los 24 de pruebas/utilidades se localizaron aparte; no son evidencia de ejecución de cadenas en V2. No se encontró referencia directa a eval/Function, import dinámico ni equivalentes indicados en V2/laboratorio. La ausencia léxica no descarta invocación indirecta u otras fuentes.
- SW (sw.js L1) controla rutas estáticas de recursos, peticiones/caché; no apareció coincidencia de los sinks anteriores. El fetch y la política de recursos necesitan revisión P9.4/5, no se certifica ausencia de salida externa por este inventario.

### 1.3 Revisión de 184 — construcción de elementos y atributos

| Familia de coincidencias | V2 | Laboratorios | Pruebas/utilidades |
|---|---:|---:|---:|
| createElement / createElementNS | 97 | 16 | 14 |
| createTextNode | 28 | 1 | 0 |
| textContent | 192 | 43 | 74 |
| append/prepend/replaceChildren y equivalentes (llamadas directas) | 219 | 10 | 4 |
| new Option | 14 | 0 | 0 |
| setAttribute / setAttributeNS | 1 | 2 | 0 |
| style.prop = / setProperty | 46 / 1 | 2 / 0 | 0 / 0 |
| dataset.prop = | 1 | 3 | 0 |
| propiedades URL (asignación léxica) | 15 | 3 | 5 |
| URL.createObjectURL | 4 | 2 | 3 |

Referencias precisas por función (index.html salvo indicación; el JSON conserva las posiciones de todos los createElement / atributos / propiedades URL):
- **Textos en documentos/archivo/consultas:** L1 add(tag,t), literal(p,t) y L12 boldPart(p,t,tag='b') crean elementos, asignan textContent o append con cadenas. L16–52 renderizado sacramental/administrativo; L62–81 listados, índice y navegación; L161–171 revisión; L197–205 búsqueda global y tablero; L249–364 expediciones, anulaciones, actividad y ficha integral. En los dos helpers de etiqueta dinámica, llamadas documentales ordinarias usan elementos literales div/p/h3 y b/i (sin seleccionar etiqueta por texto del registro); las otras coincidencias de add son funciones de colección/opciones o codificación de respaldo. No debe confundirse una API de inserción de nodos/texto con un parser HTML. Reusar literalidad comprobada P6.4/P7.1/3/5 y probar brechas con fixtures P9.2/3. El volumen de llamadas no representa cantidad de vulnerabilidades.
- **Árbol histórico y restauración:** L215–222 issueTags (16 nombres permitidos), issueStyles (32 propiedades permitidas), issueTree e issueNode. Tercer createElement no literal: issueNode(o,depth) verifica etiqueta, profundidad, estructura, propiedades de estilo, rechaza valores con patrones URL/expresión/import, restringe src de IMG a raster base64, crea nodos y trata cadenas como texto. No aplica atributos de evento suministrados por un árbol; ignora propiedades externas que no consume. issueCheckRows llama issueNode para validar árboles de expediciones tanto en respaldo como al descifrar. Se revisarán límites de profundidad/tamaño, atributos no reconocidos, CSS y protocolos sin presumir seguridad universal; la validación por patrón no es validación de imagen completa. P9.3 deberá distinguir aceptación del lector, construcción desconectada, render y persistencia.
- **Imágenes/URL:** las 15 asignaciones léxicas V2 incluyen cuatro href de descarga (L12,67,211,341; URL.createObjectURL generadas localmente), una serialización o.src de issueTree (L217, no escritura DOM), diez asignaciones de src a imágenes. L1 tres usos: encabezado/documento, logoPreview y FileReader→new Image; reloadInstitution limita prefijo MIME raster y selector local limita tipo/tamaño y decodificación. L109,112,116,133,206: visor, miniaturas, importación local y mesa; photoValidate exige vínculo y patrón de datos raster base64 en respaldos. L218 árbol histórico valida patrón; L340 informe usa logo ya cargado. No se observaron asignaciones de href externo derivadas del texto del registro; no se acredita rechazo de todo protocolo ni decodificación estricta en todos los flujos. P8.1/P8.3 ya demostraron que logo/foto con prefijo pero no decodificables pueden ser aceptados por lectores; P6.3 es diagnóstico separado y P8.4 recupera marcador/configuración inconsistente. No resolver ni extrapolar 175/178.
- **Atributos/clases/selectores/CSS:** L81 único setAttribute V2, aria-current con valor booleano textual; L12 ún. dataset.photoRecord=r.id, utilizado mediante lectura del dataset en listados con selector literal [data-photo-record], no tratado como markup. L204 selector concatenado con vistas constantes del menú rápido. Estilos ordinarios de plantillas, tabla/visor y proporciones, valores de diseño fijos o indicadores/medidas; L218 setProperty de árbol histórico con allowlist y controles limitados, y L342 elemento style construido desde selección interna index/portrait-landscape de impresión, no desde texto del documento. Revisar P9.2/4 compatibilidad de estilos y política de atributos. Las opciones select se crean con Option, con catálogos, filtro o metadato de foto/índice, no template HTML.
- **Eventos y CSP:** localización HTMLParser: index.html L1 c32958 botón issuePrint con atributo onclick="window.print()" intrínseco fijo; JS lo reemplaza en L316 por handler con controles vigentes. Existe un script en línea L1 y estilo en línea (incluidos estilos de documento/impresión); inventario de 192 asignaciones léxicas de .on... en V2 puede incluir handlers DOM, IndexedDB, FileReader y otros callback, no son 192 atributos HTML inline. La aplicación V2 no se ha modificado para imponer CSP; documentar estos puntos en P9.4/5.
- **Laboratorios:** D04 custodia (L26–35,62–66) usa createElement de etiquetas literales, aria-labelledby con títulos constantes, textContent y callbacks; E05 interfaz L35/96 usa option y enlace Blob local; D07 interfaz L35 descarga Blob local; P6.3 L85–87 carga Image después de preflight separado. E05 HTML referencia dos scripts y CSS locales; su lanzador Python L17,41 transmite CSP específica del laboratorio, no una política activa V2. D07 HTML L11 cinco scripts relativos; formas de ambos laboratorios tienen listeners submit que llaman preventDefault (E05 L85/86/108; D07 L43/53/64). No inferir aislamiento de cualquier entorno ni compatibilidad de una CSP productiva por estas rutas.

### 1.4 Decisiones y continuidad

P9.1 concluida **como inventario estático**, no prueba de ausencia de XSS ni aprobación de CSP. No actualizar matriz literal; 181–184 se dictaminarán en P9.6 junto a evidencia dinámica. No se solicitaron pruebas manuales. P9.2 debe priorizar caracteres y texto libre (reusar P6.4/P7.1), marcadores sintéticos inocuos, rechazo de atributos/etiquetas/protocolos no permitidos en issueNode y rutas de foto/logo, sin enviar peticiones externas ni usar archivos reales. P9.3 focalizará lectores de respaldos y render de vistas/consultas, con puertas de revisión. P9.4/5 diseñará CSP aislada y verificará compatibilidad; no introducir política en index.html o sw.js congelados, no publicar.

El diagnóstico P84, V2 y demás candidatos permanecen separados. 139,178, F19 y bloqueos previos siguen condicionando toda promoción.


### Resultado P9.1 contrastado con CI (24/12/2026)

Commit ef7682a7f46b9c879518b80e378d03afde77775f, [CI 51473491139](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51473491139), job 159068307527, success: 68 lógica + 144 formularios + 252 Playwright = **464/464**. La comprobación local del inventario reproducible verificó 40/40 blobs; la regresión no ejecuta el nuevo escáner automáticamente, y no reemplaza su comprobación local ni prueba ausencia de inyección.

## 2. P9.2 — Entradas especiales, elementos, atributos y protocolos

| Nº | Requisito literal | Foco de la intervención |
|---|---|---|
| 185 | Verificar el tratamiento seguro de caracteres especiales. | Reusar P6.4/P7.1; caracteres mixtos, entidades literales, Unicode y salto/espacio internos en dos rutas UI. |
| 186 | Probar entradas que contengan etiquetas HTML maliciosas. | Marcadores sintéticos inocuos de etiquetas en documento sacramental y carta: comprobar texto en lugar de nodos activos. |
| 187 | Probar atributos de eventos y scripts maliciosos. | Testigo local que sólo incrementa variable ficticia si se ejecutara; etiquetas/atributos de árbol histórico, estilos inválidos, sin inserción activa ni ejecución intencional. |
| 188 | Rechazar direcciones y protocolos ejecutables no autorizados. | Contrastar guardas de issueNode y validación directa de logo/foto; no realizar tráfico externo ni leer archivo local. |

### 2.1 Ensayos nuevos (pendientes de CI)

- P9.2.1 (P92_LITERAL_UI): dos altas ficticias por UI ordinaria (una carta y una partida sacramental), texto especial interno con entidades literales, símbolos, diacrítico combinado, emoji, NBSP, espacios y salto de línea, etiquetas span/img/script/svg y atributos de evento con un único testigo local inocuo. Comprobar persistencia exacta de campos, vista previa como texto (no nodos ni atributos de evento) y testigo sin ejecución, tampoco expedición, impresión o descarga. No repetir los 24 modelos de P6.4/P7.1 ni equiparar un testigo a cobertura exhaustiva. Los marcadores no contienen solicitudes de red, exfiltración ni cambios persistentes diferentes del fixture.
- P9.2.2 (P92_DETACHED_TREE): invocación directa de issueNode en un navegador descartable, sin aplicar un respaldo ni insertar el árbol en la página. Once etiquetas fuera de lista y cinco estilos no permitidos (clave, URL/expresión/import en valor, tipo inválido), nueve fuentes de imagen no autorizadas; una etiqueta válida con campos extra de eventos, atributos, identificación, URL y srcdoc que deben ser ignorados, texto inerte exacto, dos controles positivos de estilo permitido y raster sintético. Se usa un centinela pasivo de asignación src sólo durante la prueba: registra cualquier intento no raster válido y suprime side effects sin lanzar error, para no permitir tráfico externo; el rechazo debe provenir del código V2. Se restaura el descriptor original al terminar. No atribuir seguridad universal de CSS a cinco variantes. Inventario exacto, sin persistir árbol ni abrir documento real.
- P9.2.3 (P92_PROTOCOL_SCHEMA): invocación directa del validador de respaldo con nueve pares logo/foto de protocolos o tipos/direcciones fuera del contrato (javascript inerte, HTML, SVG, HTTPS/HTTP ficticios, blob, file ficticio, relativa a protocolo y prefijo con espacio). No se carga ni descodifica cada URL, no se selecciona archivo, no se aplica ni restaura. Controles: raster válido y comparación de prefijo con base64 inválido (esperado carácter no permitido rechazado en foto, permitido en logo por prefijo); raster no decodificable (ambos aceptados, brecha ya observada P8.1/P8.3). Verificar entrada e inventario inalterados. Un rechazo del validador estructural no demuestra control integral de protocolos en todas las rutas, ni verificación completa de decodificación. No corregir datos ni promover V2.

Reutilizar el inventario P9.1, las pruebas de literalidad P6.4/P7.1 y diagnóstico P6.3 sin integrar. El escáner de P9.1 sigue fijado a su corte anterior: este commit añade pruebas, no cambia los recursos funcionales inventariados. Las rutas de lectura reales de JSON y PDOC, búsqueda, render histórico y documentos importados se reservan para P9.3 para evitar repetir ensayos. No activar CSP todavía.

Ejecución prevista: 68 lógica + 144 formularios + 255 Playwright = **467**. Sintaxis de los tres ensayos nuevos comprobada localmente con node --check. Navegador integrado pendiente de GitHub Actions; no asumir PASS antes de leer logs. No se solicitó intervención manual. No se altera matriz literal ni condiciones previas de promoción (139,178,F19 y demás bloqueos).

Próxima P9.3: confirmar CI y probar lectores/representación de respaldos autenticados con contenido ficticio, sin restaurar datos reales.


## 3. P9.3 — Importación autenticada y representación de contenido

| Nº | Requisito literal | Alcance de la intervención |
|---|---|---|
| 189 | Probar contenido malicioso introducido mediante respaldos importados. | Lectores autenticados JSON/PDOC a través del verificador V2, controles de rechazo y restauración real sólo de conjuntos ficticios. |
| 190 | Verificar que las vistas previas, búsquedas y documentos no ejecuten código introducido por el usuario. | Búsqueda global, recuperación, vista previa sacramental y administrativa, historial y archivo de documentos expedidos después de restaurar ambas clases de respaldo. |

### 3.1 Ensayos nuevos (pendientes de CI)

- P9.3.1 (P93_AUTHENTICATED_READERS): diez verificaciones por UI (cinco conjuntos cifrados y autenticados, cada uno en JSON y PDOC mediante p83Encode). Dos aceptaciones exactas de contenido especial como texto y campos extra en el árbol; ocho rechazos esperados de árbol histórico no autorizado (SCRIPT, IFRAME, propiedad CSS con URL de datos inerte, IMG con protocolo javascript inerte). No aplicar ninguno de los diez archivos. Comprobar puerta de restauración, mensaje genérico en rechazo, archivo vigente/inventario exactos y testigo local sin ejecución. Sin peticiones externas, archivos reales, descargas ni manipulación de claves reales.
- P9.3.2 (P93_RESTORED_VIEWS; dos casos, uno JSON y otro PDOC, contextos Playwright independientes): restauración V2 por el flujo normal, incluyendo autorización, copia preventiva de conjunto ficticio, bloqueo y nuevo desbloqueo; cotejar copia anterior y contenido restaurado íntegros (filas, fotos, configuración). Buscar y recuperar una partida y una carta por identificadores sintéticos contenidos en texto con etiquetas; vista previa de ambas, búsqueda de expedición histórica, detalle y papel, consulta desde archivo de documentos expedidos. Verificar marcadores literales, ausencia de nodos/atributos inyectados, testigo inocuo sin ejecución, representación del árbol mediante etiquetas y estilo permitidos sin aplicar campos extra. Los campos extra conservados en el respaldo se tratan como datos inertes; no se afirma que se saneen o eliminen del almacén. Cotejar de nuevo contenido íntegro, cero impresiones o nuevas expediciones, sólo una descarga preventiva por perfil. No emitir, anular, reimprimir, publicar, depurar residuos ni tocar archivo habitual.

El ensayo usa las mismas protecciones reales V2 y los auxiliares de P8.3/P8.5 para cifrar fixtures y comprobar las copias. Marcador reutilizado de P9.2, sin tráfico de red derivado del payload, exfiltración ni acceso a archivos locales. La seguridad de la copia autenticada no es garantía de que su contenido sea confiable: comprobar las estructuras y cada destino de representación. Los casos acotan las rutas ensayadas, no acreditan ausencia universal de XSS. No integrar diagnóstico, no añadir CSP funcional.

Estado al preparar P9.3 (24/12/2026): P9.2 [CI 51601772461](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51601772461), job 159492038380, todavía en ejecución; lógica y formularios completados según pasos, Playwright sin conclusión. P9.3 añade tres casos y deja prevista regresión de **470** (68 lógica + 144 formularios + 258 Playwright); sintaxis de los nuevos casos comprobada localmente con node --check, ejecución integral pendiente. No contar como aprobada ninguna prueba dinámica P9.2/P9.3 hasta contrastar resultados y testigos. Si falla, documentar y distinguir problema de ensayo y hallazgo del candidato antes de continuar. No se solicita prueba manual.

Próxima P9.4: comprobar los resultados pendientes y diseñar CSP experimental aislada para 191–197, conservando V2 funcional intacto. La matriz 181–200 se dicta en P9.6; permanecen vigentes todos los condicionantes anteriores y no se autoriza promoción.


## 4. P9.4 — Política CSP experimental (24/12/2026)

### 4.0 Contraste de las ejecuciones anteriores y corrección del ensayo P9.3

- P9.2, commit eaf4110a0ef4c7615b250c6f330197f86383dd51, [CI 51601772461](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51601772461), job 159492038380: success, **467/467** (68 lógica + 144 formularios + 255 Playwright). Testigos P92_LITERAL_UI: dos modelos, campos y texto exactos, 0 markup/ejecución/descargas; P92_DETACHED_TREE: 11 etiquetas, 5 estilos, 9 protocolos rechazados y 0 asignaciones src no autorizadas; P92_PROTOCOL_SCHEMA: 9 pares rechazados, matices de base64 y raster no decodificable confirmados. No extender esos resultados a otras entradas.
- P9.3, commit 132246ca919617b7a0df484f5cbaf2db932e461a, [CI 51602650547](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51602650547), job 159494965434: failure, 256 Playwright PASS + 2 fallos (68 + 144 previos PASS; **468/470** parciales, no regresión verde). P93_AUTHENTICATED_READERS PASS: 2 lectores, 2 verificaciones exactas aceptadas, 8 negativas rechazadas, puerta inhabilitada, vigente/inventario exacto, 0 ejecución y descargas. Ambos P9.3.2 alcanzaron restauración, apertura, copia preventiva, cotejo exacto y búsqueda (aserciones anteriores al fallo), pero agotaron tiempo esperando botón «Recuperar» en L3490. El código V2 redefine globalRender para mostrar igCard y «Ficha integral», no globalCard. Se corrige únicamente la prueba: seleccionar tipo Registro, abrir Ficha integral, comprobar texto y ausencia de nodos/eventos inyectados en ficha, pulsar «Recuperar registro» y seguir comprobando los documentos. No se elimina ninguna comprobación de seguridad. Fallo de localización del control, no evidencia de fallo criptográfico ni resultado satisfactorio de los dos ensayos completos; se reejecutan automáticamente.

| Nº | Requisito literal | Alcance de P9.4 |
|---|---|---|
| 191 | Diseñar una política CSP compatible con ParroDoc. | Propuesta restrictiva por cabecera para laboratorio local; compatibilidad V2/PWA pendiente de P9.5. |
| 192 | Restringir los orígenes autorizados de scripts. | script-src self, script-src-attr none, sin unsafe-eval ni unsafe-inline; dos orígenes ficticios. |
| 193 | Restringir las conexiones externas innecesarias. | connect-src self: comprobar fetch local y denegación al segundo origen; no tráfico de Internet. |
| 194 | Restringir contenido incrustado no autorizado. | object-src/frame-src/media-src none; img, font, manifest y worker bajo reglas explícitas. |
| 195 | Revisar y reducir los scripts y estilos en línea cuando corresponda. | Inventario exacto V2, propuesta de hashes/extracción y ensayos de inline/CSSOM; sin tocar V2. |
| 196 | Restringir el envío de formularios hacia destinos externos. | form-action none; comprobar envío nativo local y de distinto origen. |
| 197 | Evaluar mecanismos de protección contra la inclusión de ParroDoc en marcos externos. | frame-ancestors none por cabecera, acceso directo y control de marco sin política. |

### 4.1 Política de laboratorio

politica-csp-p94.cjs contiene la cabecera candidata, servidores HTTP de bucle local en dos puertos efímeros y lista cerrada de rutas ficticias (sin acceso a ficheros, perfiles, archivo parroquial ni Internet). No lanza V2. Política:

    default-src 'none'; script-src 'self'; script-src-attr 'none';
    style-src 'self'; style-src-attr 'none'; img-src 'self' data:;
    font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self';
    media-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none';
    form-action 'none'; frame-ancestors 'none'

Decisiones: no habilitar unsafe-inline, unsafe-eval, wildcard ni origen de terceros. El origen propio sigue siendo una autorización amplia (incluye todos los recursos compatibles del mismo origen); no equivale a CSP estricta basada en hash/nonce ni a integridad por archivo. Explorar hashes exactos y/o extracción de scripts y CSS propios antes de integrar. Se conserva self en connect/worker/manifest para estudiar las rutas de SW/PWA y caché; no se ha probado compatibilidad todavía. Se permite data: exclusivamente en img-src por los raster de V2; CSP no filtra MIME ni valida decodificación del raster, y esto no corrige anomalías P8/P9.2. Descargas Blob, impresión y caché offline requieren evidencia P9.5. Form-action y frame-ancestors se declaran de forma explícita (no heredan default-src); frame-src y frame-ancestors no son intercambiables. No añadir report-uri/report-to externo, ni recopilar payloads; sólo directiva efectiva/disposición, rutas de prueba y resultados booleanos. No considerar CSP saneamiento ni frontera absoluta contra salida de datos.

### 4.2 Inventario V2 y alternativas sin integración

Corte 132246ca919617b7a0df484f5cbaf2db932e461a, index.html blob Git 9dcab42825ad59fa7fa519b482cb986fb1cffd48 verificado localmente. HTMLParser: un script inline (191918 bytes), un style inline (6725 bytes), nueve atributos style, un onclick fijo en botón issuePrint reemplazado por handler funcional, cero elementos form. Sin CRLF. SHA-256 base64 de bloques tal como están (sin etiquetas):

- script: sha256-/iOHXoxygCzXfKSL5oXzDu8runRtw1i965HUOqAxMQo=
- style: sha256-+WFphBhz2HORM1A7YWkMHn4MV8uyETSILWhb3Ar+vOg=

Son candidatos de prueba, no una política instalada: cualquier cambio de bytes exige calcular de nuevo; en P9.5 comprobar hash real en navegador y efecto de atributos style/onclick y CSSOM (15 style.cssText, 1 style.setProperty por inventario léxico). La cabecera estrictamente restrictiva anterior no puede aplicarse directamente a V2 porque bloquearía el script y style inline actuales. Evaluar dos opciones separadas: A) hash exacto de cada bloque en copia inmutable de observación (sin cambiar V2); B) eventual extracción a recursos locales y sustitución de atributos inline/handler estático con clases/callbacks, sólo con autorización de integración posterior y regresión. No cambiar candidato, sw.js, despliegue, workflows ni perfil habitual.

Referencias normativas explicativas consultadas: [MDN script-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src), [script-src-attr](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src-attr), [style-src-attr](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/style-src-attr), [connect-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src), [form-action](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/form-action), [frame-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-src), [frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors). Condiciones de GitHub Pages y alcance de meta vs cabecera reservados para 200.

### 4.3 Pruebas incorporadas

- P94_SCRIPT_STYLE: cabecera exacta, script/CSS propios funcionales frente a segundo origen, inline script/evento/estilo y Function inocuo; contrastar directivas efectivas, callback permitido, CSSOM (propiedad y cssText caracterizado), base-uri y ausencia de solicitud de script ajeno. Control sin cabecera para demostrar que los marcadores/recursos son operativos.
- P94_DESTINATIONS: fetch propio permitido y otro origen local rechazado; iframe y object tanto propio como externo, envíos nativos de formularios sin campos en ambos orígenes. Comprobar eventos de política, cero solicitudes a destinos bloqueados, página conservada, control sin política con fetch y POST ficticio al segundo origen. No inspeccionar contenido de solicitudes.
- P94_FRAME_ANCESTORS: acceso directo a hijo protegido, inclusión de control sin política y denegación de inclusión del hijo protegido desde el segundo origen; mensaje ficticio y señal de bloqueo. La solicitud inicial al servidor del hijo puede llegar: la cabecera gobierna si se puede mostrar el documento, no si se solicita.

Validación local: node --check de suite completa y módulo PASS; smoke HTTP Node, seis respuestas (cabecera exacta, control sin cabecera, ping dos orígenes, V2 404, HTML del marco esperado) PASS. Se intentó ejecutar los cinco casos seleccionados (dos P9.3 corregidos, tres P9.4) con Playwright instalado localmente, pero no se iniciaron: /usr/bin/chromium es un lanzador sin binario /usr/lib/chromium/chromium; tampoco hay navegador descargado de Playwright. No confundir preflight del ejecutor con fallos del candidato ni contar PASS de navegador. Ejecución GitHub Actions pendiente con Chromium instalado por CI; prevista **473** (68 lógica + 144 formularios + 261 Playwright). La matriz 181–200 se mantiene hasta dictamen P9.6. Próxima P9.5: confirmar los testigos pendientes y evaluar fotos/logos, recursos, descargas, generación/impresión y límites de GitHub Pages (198–200) sin integrar ni publicar. Ninguna prueba manual solicitada.


### 4.4 Rectificación dirigida tras CI 51605280742 — sin avanzar de fase

24/12/2026. Commit c1a61863498c9a07b6a1f17e17817aa765faae2a, [CI 51605280742](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51605280742), job 159503744188: failure; 68 lógica, 144 formularios y 258 Playwright PASS, tres Playwright FAIL, **470/473** parciales. Última regresión completa verde: 467/467 en P9.2. No contar 470 como nueva aprobación global ni cerrar 189–197.

- P93_AUTHENTICATED_READERS PASS (2 aceptaciones exactas, 8 negativas, cero testigo/descargas, vigente e inventario exactos). P9.3.2 JSON y PDOC alcanzaron búsquedas, ficha integral, recuperaciones, vistas actuales y papel histórico literal sin testigo de ejecución ni markup activo, pero fallaron L3503: issueTree devolvió style {} frente a white-space: pre-wrap. La aserción usaba una función de recaptura como oráculo de presentación; su resultado puede no ser equivalente al CSSOM efectivo. issueNode asigna la propiedad permitida; issueTree enumera propiedades CSSOM y selecciona únicamente claves de issueStyles. Posible expansión de la propiedad abreviada a otras claves en Chromium; el log aún no prueba si el estilo se aplicó. Conservar como observación expresa: pérdida en proyección de recaptura observada, efecto visual y causa concreta por comprobar. No declarar fidelidad de capturas, expediciones nuevas ni impresión resueltas.
- Corrección P9.3.2 sólo de auditoría: mantener fixture exacto, comprobación de texto literal, nodos/atributos/eventos inertes, cotejo de respaldos e inventario. Comprobar directamente forma del árbol DOM, contenido de los nodos de texto, únicos atributos permitidos, white-space declarado y computado en las dos rutas (historial y archivo de expedidos). Separar resultado de recaptura issueTree y enumeración de claves CSSOM: exigir que estructura/texto sean exactos; si white-space se omite, comprobar estilo efectivo y ausencia de la clave abreviada en enumeración, registrar captura no exacta en testigo P93_RESTORED_VIEWS, no reinterpretar como fidelidad de recaptura. Ambas rutas deben coincidir. Si el estilo efectivo no es pre-wrap, el ensayo seguirá fallando y requerirá dictamen. Limitar espera de control y fijar vista Listado. No tocar issueTree, issueNode ni otro recurso V2.
- P94_SCRIPT_STYLE PASS: cabecera exacta, script/CSS/callback de origen propio permitidos, segundo origen/inline/evento bloqueados, Function rechazado, base controlada y propiedad CSSOM/cssText aplicadas, control sin política positivo. P94_FRAME_ANCESTORS PASS (acceso directo, marco control positivo, inclusión externa bloqueada, solicitud inicial posible). P94_DESTINATIONS FAIL por timeout L3557 al pulsar segundo formulario después del primero. Fetch local/ajeno ya contrastados antes del fallo; no se completaron otros asertos de destinos. La política puede impedir la navegación sustituyendo el documento, por lo que no debe reutilizarse esa misma página como si siguiera intacta.
- Corrección P9.4.2 sólo de auditoría: primero comprobar las directivas connect-src/frame-src/object-src, ausencia de solicitudes y página original; después comprobar cada envío de formulario nativo en una página independiente con su destino real, evidencia específica form-action de cabecera (evento enforce o consola) y cero solicitudes al servidor. No exigir que tras el bloqueo se conserve el documento de navegación. Añadir controles positivos sin política con POST local y de segundo origen, además del fetch. Sin ampliar fuentes, cambiar directivas, eliminar asertos de seguridad ni desactivar protección. Acotar esperas por control; tiempo del caso 60 s.

Validación local de la suite completa corregida con node --check: PASS. Chromium local sigue ausente; reejecución integral por GitHub Actions, **473** casos previstos (68 + 144 + 261). No se añade ni elimina ningún caso, sólo se corrigen y refuerzan los dos ensayos afectados (tres instancias). Mantener detenida P9.5 hasta contrastar esta ejecución y, si se confirma pérdida de recaptura, considerar limitación de fidelidad documental al dictaminar la fase. Matriz, recursos funcionales, workflows y política candidata intactos; sin pruebas manuales, publicación, migración, promoción, limpieza o fusión.


## 5. P9.5 — Compatibilidad de la política candidata y límites de entrega (24/12/2026)

### 5.0 Regresión verde y límite de fidelidad documental

Commit a032419e082009195246913f6ae08a1ec63392bd, [CI 51607093459](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51607093459), job 159509829926: success, **473/473** (68 lógica + 144 formularios + 261 Playwright). Se contrastaron los testigos, no sólo el estado del workflow.

- P93_AUTHENTICATED_READERS: dos archivos aceptados exactos y ocho rechazados, sin aplicar, vigente e inventario exactos. P93_RESTORED_VIEWS, JSON y PDOC: copias preventiva/restaurada exactas, dos búsquedas y previsualizaciones actuales, historial y archivo documental, campos extra del árbol ignorados, cero testigo/impresiones, una descarga preventiva por perfil. La representación de white-space fue pre-wrap tanto declarada como computada, pero cssomKeys = [white-space-collapse, text-wrap-mode] y captureWhiteSpace = null, captureExact = false en ambos casos; **recaptura no fiel del estilo abreviado** confirmada. issueTree sólo recoge claves de issueStyles y no recoge esos dos longhands; issueCommit usa issueTree y rearma mediante issueNode. No alegar pérdida de texto, fallo criptográfico o pérdida visual en la lectura del árbol original: se observó omisión en recaptura. Puede afectar fidelidad de formato en una nueva expedición; mantener como limitación documental a valorar en 199/P9.6 y eventual corrección funcional separada autorizada. No modificar expediciones ni candidatos.
- P94_SCRIPT_STYLE: script/CSS local y callbacks permitidos, inline de script/evento/CSS y Function rechazados, CSSOM property y cssText permitidos, base-uri efectiva, control positivo. P94_DESTINATIONS: fetch propio permitido, ajeno bloqueado, cero solicitudes de frame/object y formularios bajo política, evidencia form-action en ambos orígenes, dos controles POST positivos. P94_FRAME_ANCESTORS: acceso directo y control positivo, inclusión ajena bloqueada por cabecera; petición inicial al hijo posible. Política todavía experimental, no instalada.

| Nº | Requisito literal | Alcance de P9.5 |
|---|---|---|
| 198 | Comprobar compatibilidad con fotografías, logotipos y recursos locales. | V2 inmutable por cabecera con hashes, fotos y logo raster sintéticos decodificados, SW/caché/reapertura offline y dos descargas de respaldo cifrado verificadas. |
| 199 | Comprobar compatibilidad con la generación documental y la impresión. | Diagnóstico de vista previa, índice e informe, impresión simulada y regla @page con/sin hashes permitidos; no adjudicar fidelidad de impresión física ni cerrar limitación de recaptura. |
| 200 | Documentar las limitaciones de las políticas de seguridad disponibles en GitHub Pages. | Evidencia documental del alojamiento y alcance real de meta frente a cabecera, sin publicar ni consultar archivos parroquiales. |

### 5.1 Laboratorio sobre los cuatro blobs V2 inmutables

compatibilidad-csp-p95.cjs añade exclusivamente auditoría. Abre servidor HTTP local en puerto efímero, ruta cerrada /, /index.html, /sw.js, /manifest.webmanifest, /icon.svg; devuelve 404 para auditoría o cualquier otra ruta. Verifica huellas Git SHA-1 exactas (index 9dcab42825ad59fa7fa519b482cb986fb1cffd48; SW 877d02af265a08be00c037a1c9096d33be94bc1b; manifest 1ccd9a9e9ea138071c3aeda76606fd41a6438ff1; icon dc2784a2c0d850f92d5bdd69b926d15ecceb70cc) y hashes SHA-256 fijados en 4.2. Si difiere algún byte, rechaza inicio; no recompone candidato. Sólo entrega copia idéntica de los cuatro recursos públicos del checkout de auditoría, no explora ficheros ni abre perfiles existentes. El documento recibe política por cabecera; SW recibe su propia política P94 con connect-src self para obtener recursos de su origen. No desplegar, no introducir CSP en index.html ni SW, no modificar workflows.

Dos variantes de prueba por cabecera derivadas de P94, ambas sin unsafe-inline ni unsafe-eval, script-src con hash exacto del bloque estático, script-src-attr none, resto de orígenes/directivas conservados:

- static-hashes: style-src con hash del estilo estático, style-src-attr none. Se prevé bloqueo de los nueve atributos style HTML y del style dinámico insertado por daPrint. La compatibilidad funcional no demuestra equivalencia visual; las declaraciones CSSOM se comprobaron por separado en P9.4.
- page-hashes: mismo control de script/atributos y style-src añade exclusivamente estas dos huellas de regla @page fija generada por daPrint (sin autorizar CSS inline general):
  - @page{size:letter landscape;margin:12mm} → sha256-HS7KVqU62GGl1zbzhg73ICWU2RuppUo2dWd9MbTXcG4=
  - @page{size:letter portrait;margin:12mm} → sha256-QZwr5eNNaveVftHWqvS0dA9zqcCvnnunEiDpJtmd8u4=
  El único propósito de la segunda variante es comprobar CSSOM/compatibilidad de esos dos bloques; no declarar que sea una política lista para integrar. No incluir unsafe-hashes ni allowlist de atributos style indiscriminada; una futura extracción hacia clases/CSS externo exigiría revisión funcional autorizada.

### 5.2 Ensayos incorporados

- P95_OFFLINE_RASTERS_BACKUPS: inicializar sólo perfil Playwright descartable con datos, logo y fotografía PNG sintéticos (12×9), una partida y carta ficticias con historial; cotejo exacto. Comprobar servidor, cabecera, cuatro recursos en Cache Storage, SW controlador; sin conexión, recargar vía SW, verificar cabecera preservada y desbloquear de nuevo. Recuperar la partida, observar fotografía y visor con src y dimensiones naturales exactas, vista previa con logo decodificado; crear y descargar respaldo cifrado JSON y PDOC por controles reales y releer con contraseña ficticia para cotejar filas, fotos y configuración. No restaurar, emitir ni imprimir. Registrar bloqueo de atributos style y directivas observadas; no equiparar éxito de carga a fidelidad visual completa ni acceso a los perfiles reales.
- P95_PRINT_STYLES (dos casos independientes): cada modo en su origen y perfil ficticio, autorización normal de índice y reporte, vista previa de tabla, ruta original daPrint, stub de window.print que captura regla CSSOM @page y contenido ficticio mientras área está activa. static-hashes debe mostrar regla omitida bajo CSP y evento style-src-elem; page-hashes debe autorizar las dos reglas con orientación correspondiente. Verificar limpieza posterior, contenido original exacto y dos llamadas por perfil. No imprimir físicamente ni generar PDF (stub sólo para observar el estado); no certificar paginación final, fidelidad de nuevos documentos ni equivalencia visual. Dejar abierta discrepancia de recaptura de P93 y estilos inline HTML.

Validación realizada localmente: node --check de módulo y suite completa, cuatro blobs y hashes estáticos exactos; smoke HTTP de diez respuestas byte a byte en las dos variantes, dos rutas de auditoría 404, cabeceras verificadas, dos hashes @page y orígenes distintos; PASS. Chromium local sin binario (limitación ya registrada); casos de navegador pendientes de CI. Se añaden 3 casos (uno offline y dos de impresión), regresión prevista **476** (68 + 144 + 264 Playwright), no asumir PASS.

### 5.3 GitHub Pages: capacidades y límites (requisito 200)

Consulta documental el 24/12/2026, no se modifica ni publica ningún sitio ni se comprueba un despliegue productivo:

- [GitHub Docs: What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) describe servicio de alojamiento estático de HTML/CSS/JS. [Creating a GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) explica que no ejecuta lenguajes de servidor. No identificamos en documentación oficial una configuración de cabeceras CSP arbitrarias por repositorio. [Discusión de producto GitHub #54257](https://github.com/orgs/community/discussions/54257), respuesta del 2/5/2023, señala no soporte de personalización de cabeceras en ese momento; no es por sí sola confirmación de cabeceras actuales del sitio concreto. [Discusión #32112](https://github.com/orgs/community/discussions/32112) evidencia histórica de limitación en protección de marcos públicos. Mantener verificación del host real como condición previa a cualquier publicación.
- [W3C CSP3, §3.3](https://www.w3.org/TR/2023/WD-CSP3-20231206/#meta-element) y [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) distinguen meta CSP de respuesta HTTP. Meta sólo aplica desde su posición (debe estar antes de recursos a proteger), no soporta frame-ancestors, sandbox, report-uri ni Report-Only. [MDN frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors) confirma ausencia de soporte en meta. Una política meta no equivale al resultado de P94_FRAME_ANCESTORS ni puede controlar la cabecera de la respuesta del SW. No sustituir por frame-busting JS y declarar cumplimiento. No enviar informes a terceros.
- Para una posible entrega posterior: elegir alojamiento o intermediario controlado con cabeceras HTTPS verificables si se requiere frame-ancestors none (o mecanismo equivalente validado); meta temprana puede ser un endurecimiento parcial en sitio estático, con limitación expresa. Una decisión de alojamiento, modificación del paquete, hash de contenido, actualización de caché/SW, verificación online/offline/host real y cualquier publicación requieren autorización aparte. Cabecera observada sólo en laboratorio por bucle local, no en GitHub Pages, y ninguna política puede retroactivamente cambiar copias offline ya guardadas.

Próxima P9.6: verificar resultado CI y testigos de P95, dictaminar individualmente 181–200, conservar limitaciones y recomendación condicionada. No modificar literal de matriz antes del dictamen; sin promoción de rama, migración, correlativos, limpieza, fusión, publicación ni datos reales. No solicitar repetir pruebas manuales.
