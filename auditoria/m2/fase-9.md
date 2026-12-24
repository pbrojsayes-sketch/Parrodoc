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
