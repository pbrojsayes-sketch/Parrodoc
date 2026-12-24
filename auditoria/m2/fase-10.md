# Fase 10 — Dependencias, cadena de suministro y funcionamiento autónomo (RC1 M2)

Fecha local de apertura: 24/12/2026, El Salvador. Rama `rc1-m2-seguridad`. Corte exacto `8b7ac938bde5ea0312173d81c2e18df594fc72c4`. Aceptación expresa del cierre condicionado registrada en [cierre-fase-9.md](cierre-fase-9.md). Última regresión con evidencia completa al abrir: [CI 51609349847](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51609349847), job 159517447062, 476/476 (68 lógica + 144 formularios + 264 Playwright). CI del cierre documental [51611382953](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51611382953): en curso al corte de apertura, sin anticipar conclusión. Se preservan 81 V / 56 P / 13 B de 051–200; bloqueos 066,091,096,107,118,119,120,124,125,127,130,139,178; 069 P y F19 bloqueada. La aceptación no elimina reservas R9-A–D ni autoriza promoción. Matriz literal intacta.

| Intervención | Requisitos | Alcance |
|---|---|---|
| P10.1 | 201–204 | Inventario de dependencias y versiones; revisión documental de vulnerabilidades. |
| P10.2 | 205–208 | Recursos externos, integridad, SHA de acciones y permisos mínimos, por lectura. |
| P10.3 | 209–210 | Exposición de secretos sin imprimir valores; procedimiento de actualización y regresión. |
| P10.4 | 211–216 | Auditoría de SW, cachés, actualización, confidencialidad, obsolescencia y pestañas mixtas. |
| P10.5 | 217–220 | Evidencia offline y ensayos diferenciales de conservación y aislamiento. |
| P10.6 | 201–220 | Dictamen individual y condiciones de cierre. |

## 1. P10.1 — Inventario y exposición al riesgo (corte documental)

| Nº | Requisito literal | Resultado provisional |
|---|---|---|
| 201 | Inventariar las dependencias utilizadas en producción. | V — inventario de recursos propios y plataforma en el candidato congelado; no significa que el navegador concreto esté actualizado. |
| 202 | Inventariar las dependencias utilizadas para pruebas. | P — directas, módulos, runtimes y acciones identificados; falta inventario exhaustivo de transitivas, binarios y componentes de runner. |
| 203 | Identificar y fijar las versiones correspondientes. | P — versiones directas de Playwright exactas; etiquetas de acciones, runtimes y plataformas flotantes; sin lock completo ni hashes de distribución. |
| 204 | Evaluar vulnerabilidades conocidas en las dependencias. | P — contraste de avisos concretos, brecha importante de navegador de CI y driver Python antiguo; no evaluación exhaustiva del grafo real. |

### 1.1 Alcance y método

Árbol Git recursivo no truncado: 78 blobs; 34 Markdown excluidos de la inspección de recursos; 44 recursos inventariados (43 código/configuración y recursos; 1 inventario JSON anterior). Los 44 SHA de contenido devueltos por GitHub coinciden con los del árbol; esta comprobación por metadatos no sustituye verificación criptográfica independiente de bytes distribuidos. Se revisaron referencias HTML, imports literales JS/Python, workflows y manifest. No se trata de un AST ni demuestra ausencia de dependencias dinámicas construidas por código. [Inventario por archivo y SHA](inventario-dependencias-p101.json). Se reutiliza inventario P9.1, sin repetir pruebas manuales. No se instalaron nuevos recursos, ni se ejecutaron aplicaciones o dependencias externas durante esta revisión de lectura.

### 1.2 Aplicación habitual V2

| Recurso | SHA de blob Git | Dependencia |
|---|---|---|
| icon.svg | `dc2784a2c0d850f92d5bdd69b926d15ecceb70cc` | SVG local |
| index.html | `9dcab42825ad59fa7fa519b482cb986fb1cffd48` | HTML/CSS/JS propios, manifest e icono locales |
| manifest.webmanifest | `1ccd9a9e9ea138071c3aeda76606fd41a6438ff1` | Metadatos PWA locales |
| sw.js | `877d02af265a08be00c037a1c9096d33be94bc1b` | Service Worker y Cache Storage nativos |

No se encuentra gestor de paquetes de producción, dependencia npm/PyPI funcional, CDN declarado, import remoto, fuente CSS externa declarada ni framework externo en los cuatro archivos. El HTML incluye un bloque script propio y enlaza icono/manifest locales. APIs de plataforma identificadas: Web Crypto, IndexedDB, localStorage, Service Worker/Cache Storage, BroadcastChannel, Web Locks, Blob, FileReader, URL, Canvas e impresión. El navegador, SO y sus componentes criptográficos/almacenamiento sí constituyen dependencia operativa; el usuario usa Windows/Chrome; su parche exacto no fue medido ahora. El servidor local sólo proporciona archivos estáticos en ensayos; no equivale a servidor de datos. La ausencia de paquetes de aplicación no prueba por sí sola ausencia de red en tiempo de ejecución (205/219), seguridad de SW (211–216) ni ausencia de vulnerabilidades del navegador.

### 1.3 Herramientas de auditoría y pruebas

| Componente | Declaración / versión | Evidencia y fijación |
|---|---|---|
| CI principal: Node.js y npm | Node 22; npm no fijado explícitamente | Log CI 51609349847: Node v22.23.5, npm 10.9.9; resolución variable en próximas ejecuciones. Node estándar, incluido `node:sqlite` experimental de la línea 22; no paquete sqlite externo declarado. |
| Playwright npm | `@playwright/test@1.56.1` | Dependencia exacta; manifiesto upstream de 1.56.1 enlaza `playwright@1.56.1` → `playwright-core@1.56.1`; `fsevents@2.3.2` opcional macOS. Log registra instalación de tres paquetes en Linux; no `npm ls` o SBOM completo. |
| Chromium CI, Headless Shell | 141.0.7390.37, revisión 1194 | Log de instalación de ambos artefactos. FFmpeg revisión 1011; versión upstream y componentes archivados no certificados. `--with-deps` instala/resuelve dependencias del SO. |
| Runner Linux | ubuntu-24.04 | En ejecución citada: 24.04.5 LTS, imagen 20261129.29.1; no imagen inmutable fijada. Python3 para HTTP estático, versión de parche no observada. |
| F17 Windows CI | `playwright==1.52.0`, Python 3.12, Windows-latest | Versión directa exacta, pero pyee >=13,<14 y greenlet >=3.1.1,<4.0.0 según manifiesto upstream; transitivas instaladas, driver Node incluido, pip, Chrome preinstalado y parche Python no constatados para ese runner aquí. El flujo F17 usa Chrome instalado, no instala navegador mediante Playwright. |
| Preparación Windows / laboratorios | PowerShell 5.1, Python 3 y navegador local Chrome/Edge | Scripts de biblioteca estándar, py.exe/python.exe, ejecutables localizados; no versiones exactas verificadas ahora. Workflow local launcher usa windows-latest, Git, PowerShell y Python preinstalado. |
| Acciones de CI | checkout v7/v4, setup-node v7, setup-python v5, upload-artifact v4 | Tags mayores móviles, no SHA fijado. En la ejecución citada checkout v7 resolvió `3d3c42e5aac5ba805825da76410c181273ba90b1`, setup-node v7 `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`. No equivalen a pin del YAML; restantes tags se deberán resolver en 207. |

No hay package.json, package-lock.json, requirements.txt ni lock de Python del proyecto en el corte. La instalación principal deshabilita el lock (`npm install --no-save --package-lock=false`). Los manifests upstream explican el grafo declarado, no verifican el contenido real de los paquetes, dependencias incorporadas al binario ni integridad de descarga. No se logró consultar ejecuciones históricas por filtro de workflow auxiliar mediante el conector; sus declaraciones no se presentan como observación de ejecución actual. Referencias upstream: [test](https://raw.githubusercontent.com/microsoft/playwright/v1.56.1/packages/playwright-test/package.json), [playwright](https://raw.githubusercontent.com/microsoft/playwright/v1.56.1/packages/playwright/package.json), [core](https://raw.githubusercontent.com/microsoft/playwright/v1.56.1/packages/playwright-core/package.json), [Python 1.52.0](https://raw.githubusercontent.com/microsoft/playwright-python/v1.52.0/pyproject.toml).

### 1.4 Vulnerabilidades: evaluación documental, no certificado de seguridad

Fuentes consultadas el 24/12/2026:

| Componente / referencia | Contraste con corte |
|---|---|
| [GHSA-7mvr-c777-76hp / CVE-2025-59288](https://github.com/advisories/GHSA-7mvr-c777-76hp) | Aviso npm sobre autenticación TLS de instaladores, con rango publicado anterior a 1.55.1. npm 1.56.1 está fuera de dicho rango; [aviso complementario](https://github.com/SocketDev/security-research/security/advisories/GHSA-qxm8-4v54-964r) identifica corrección adicional desde 1.56.0. No extender automáticamente la clasificación npm a PyPI: 1.52.0 amerita inspección del driver integrado/actualización. F17 no invoca instaladores de navegador afectados. |
| Chromium 141.0.7390.37 | Versión observada de CI anterior a las compilaciones estables [141.0.7390.65 del 07/10/2025](https://chromereleases.googleblog.com/2025/10/stable-channel-update-for-desktop.html) (incluye CVE-2025-11458, -11460 y -11211) y [141.0.7390.107 del 14/10/2025](https://chromereleases.googleblog.com/2025/10/stable-channel-update-for-desktop_14.html) (CVE-2025-11756). Brecha de antigüedad constatada; sin demostrar alcance exacto de cada CVE en build Playwright/headless ni equivalencia de ramas Chromium/Chrome. Priorizar actualización controlada del navegador de CI; no extrapolar al Windows/Chrome habitual del titular. |
| [Node v22.23.5](https://nodejs.org/en/blog/release/v22.23.5) | El parche observado es una edición de seguridad del 11/11/2026. El [aviso de diciembre 2026 sobre JSON.parse](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability) excluye la línea 22; no demuestra ausencia de otros CVE ni del Node embebido en driver o acciones. |
| [Política de actualización de Playwright](https://github.com/microsoft/playwright/blob/main/UPDATE_POLICY.md) | Versiones de navegadores vinculadas a release de Playwright; se publican correcciones de dependencias, navegador y runtimes empaquetados. La revisión requiere inventario exacto, no sólo un npm audit. |
| GitHub Actions / SO / Python / FFmpeg / navegador del titular | No hay inventario de binarios y parches completo en el corte. Sin dictamen libre de CVE; [orientación de GitHub para fijación SHA](https://learn.github.com/learning-pathways/ghes-actions) se tratará en 207. |

Riesgo de cadena de suministro permanece abierto incluso con CI verde. El navegador de automatización antiguo y la versión Python del framework no constituyen prueba de vulneración de la PWA de producción. Decisión de auditoría: no actualizar ni fijar los YAML en esta intervención; planificar en P10.2/P10.3 un conjunto de versiones y SHA verificables, lock/registro de integridad, inventario transitivo y comprobación de avisos OSV/GHSA del conjunto resuelto más avisos de navegador y runtime, en ambiente separado autorizado. Mantener el uso de fixtures y auditoría aislada; no recomendar ejecución de archivos o sitios no confiables en el navegador antiguo. P10.4/5 reusarán evidencia ya válida.

## 2. Continuidad

Siguiente P10.2 (205–208). Revisar recursos externos declarados y solicitudes en evidencias válidas; comparar los bytes/huellas de los cuatro artefactos V2 y el paquete C06; identificar referencias inmutables de acciones y mínimos permisos. Ningún cambio funcional, de cadena de suministro o workflows se autoriza en este registro documental. No se promueve, fusiona, publica, activa migración, incorporan correlativos, limpian cachés o usan archivos parroquiales reales. No hay instrucciones manuales nuevas para el titular; el CI ordinario se disparará por el commit documental, y se verificará sin anticipar éxito.

## 3. P10.2 — Integridad de distribución, recursos externos y mínimo privilegio

Fecha local 24/12/2026. Corte exacto `430d5ff038494585ada8e77d79d4c05c49ccf47e`. Confirmadas dos regresiones anteriores a partir de logs directos, cierre P9.6 [51611382953](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51611382953), job 159524242155, y P10.1 [51612346872](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51612346872), job 159527480472: ambas success, 476/476 (68 lógica + 144 formularios + 264 Playwright). No sumar controles Windows auxiliares al total. Se mantienen los estados y reservas históricas, con evaluación provisional sólo de 205–208. Matriz literal intacta.

| Nº | Requisito literal | Estado provisional y alcance |
|---|---|---|
| 205 | Eliminar recursos externos innecesarios. | V — no se identifican recursos externos declarados de la distribución V2 congelada ni razón para retirar recursos propios; no equivale a ausencia demostrada de red en todas las rutas (219). |
| 206 | Verificar la integridad de los recursos distribuidos. | P — cuatro blobs exactos, hashes independientes y evidencia de ensamblaje C06; artefacto histórico ya no listado, sin revalidación del ZIP descargado ni hospedaje físico de entrega. |
| 207 | Evaluar y aplicar referencias SHA inmutables para las acciones de CI cuando corresponda. | P — cinco referencias resueltas y contrastadas; todavía no fijadas en workflows ni lockfile por reserva de alcance. |
| 208 | Mantener los permisos mínimos necesarios en GitHub Actions. | V — tres YAML y jobs concordantes: sólo contents:read y metadata:read implícito; sin elevar permisos. No acredita configuración global o historial completo. |

### 3.1 Recursos externos (205)

Revisión léxica del HTML, manifiesto, icono y SW vigentes: el HTML enlaza únicamente `manifest.webmanifest` e `icon.svg`, integra CSS y JS, sin scripts, hojas, fuentes, iframes, medios o formularios externos declarados. No coincidencias literales de URLs HTTP(S), CSS @import/url ni llamadas fetch/XMLHttpRequest/WebSocket/EventSource/sendBeacon/RTCPeerConnection en index.html. Manifest start_url/scope ./ e icono local. Revisión manual de 17 coincidencias src/href: 2 referencias locales de HTML; fuentes de logo/foto y reconstrucción documental provenientes de datos locales/validaciones de árbol, decodificación de archivos, y cuatro anclas para descargas Blob; no endpoint externo literal identificado. SVG con espacio de nombres estándar, no solicitud de recurso externo. SW utiliza fetch explícito para GET de navegación del ámbito y fallback de recursos propios, no CDN declarado. Se difiere evaluación exhaustiva del ámbito, reglas de caché, redirecciones y tráfico real a 211–219; la búsqueda léxica no demuestra universalmente ausencia de conexiones indirectas.

CI principal instala npm, navegador y dependencias OS; CI F17 instala PyPI. Son recursos externos de auditoría, no distribución habitual: su presencia y necesidad no se confunden con recursos de producción. Se mantienen observaciones P10.1 sobre antigüedad y fijación. En logs P10.1 se corroboran P94_DESTINATIONS (denegación del segundo origen y cero solicitudes de frame/object y formularios bajo política) y P95_OFFLINE_RASTERS_BACKUPS (4 recursos, reapertura y cabecera en caché, logotipo/fotografía, dos copias y contenido exacto). Ambos son controles en laboratorio de P9, no política de producción ni monitor integral de solicitudes. No se repiten ensayos.

### 3.2 Verificación independiente de los recursos (206)

Se recuperaron los cuatro blobs en base64 de GitHub a los commits exactos `430d5ff038494585ada8e77d79d4c05c49ccf47e` y `c22bebe5f57dd716e31cfc1e964ee11e71a47faf`. Igualdad de bytes en 4/4, no sólo identificadores del API. Se recalcularon localmente con biblioteca estándar Python Git SHA-1 (cabecera Git + bytes) y SHA-256 (bytes crudos; sin normalización de fin de línea):

| Recurso | Bytes | Git SHA-1 recalculado | SHA-256 recalculado |
|---|---:|---|---|
| icon.svg | 527 | `dc2784a2c0d850f92d5bdd69b926d15ecceb70cc` | `490322634ebe60fbd0c20fa60124e5b339551de9920bf145321a5249eed38699` |
| index.html | 226076 | `9dcab42825ad59fa7fa519b482cb986fb1cffd48` | `77776d2ec2fa513b351c57f3a896556c1ef9c44a11cabddf2df84ced75c831a0` |
| manifest.webmanifest | 279 | `1ccd9a9e9ea138071c3aeda76606fd41a6438ff1` | `8e98e04a56bd5842837f172fd6997ed25e6a5be4ecdbd9bd9e7ca4551ab30564` |
| sw.js | 861 | `877d02af265a08be00c037a1c9096d33be94bc1b` | `8f8e9ae400f6dbfdbff009fdab154094a5c74572e00b7c8b82131fe4d820d9f6` |

4/4 huellas Git coinciden con árbol no truncado, candidato c22bebe y tabla esperada del lanzador `preparar-pruebas.ps1`. [Registro verificable de huellas y acciones](integridad-cadena-p102.json) conserva corte y valores. SHA-256 es comprobación de contenido, no firma ni acreditación de origen independiente de GitHub; no asumir equivalencia de bytes de una página servida por tercero o de perfil instalado.

**Paquete C06:** [Windows 8](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47154502875), job 144424693273, demuestra 4/4 hashes Git árbol=archivo, preparación aislada y rechazo de recurso modificado. [CI del paquete](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47194252701), job 144567810420, commit 3f045a64021e5cd767f8702544fd69571532a84f, workflow idéntico al vigente: 4/4 hashes árbol=archivo, rechazo de recurso alterado, ensamblaje mínimo de 6 archivos exactos (cuatro recursos, lanzador y guía), preparación previa a subida, sin perfil/credencial ni datos reales. Log de subida: `ParroDoc-C06-c22bebe.zip`, ID 15768869346, 66293 bytes, SHA-256 `1da147aae1a9882c838eec1f59f1c713cd394d9a5b33908e1d58cf85645eb05c`, retención 7 días. La consulta de artefactos de esa ejecución devuelve lista vacía al 24/12/2026; no se descargó ni verificó el ZIP hoy. No recrear, renovar o publicar el paquete por defecto. Para nueva entrega autorizada: verificar el ZIP y cada recurso con este manifiesto de bytes, revisar procedencia del commit y del lanzador, rechazar discrepancias y conservar comprobante sin datos, sin cambiar archivos ni desactivar controles.

### 3.3 Referencias inmutables y riesgo de cadena (207)

Se resolvieron los cinco tags mayores únicos (seis usos) por endpoint commit de los propios repositorios oficiales de `actions`. SHA completo observado coincide con el descargado en logs de ejecución principal y de Windows auxiliares; GitHub reporta commit con verificación positiva en los cinco casos. Estas son referencias de resolución al 24/12/2026, **no propuestas de versión libre de vulnerabilidades ni aplicación actual del pin**.

| Referencia actual | SHA candidato contrastado | Evidencia de ejecución |
|---|---|---|
| actions/checkout@v7 | [`3d3c42e5aac5ba805825da76410c181273ba90b1`](https://github.com/actions/checkout/commit/3d3c42e5aac5ba805825da76410c181273ba90b1) | P10.1 51612346872 |
| actions/checkout@v4 | [`11d5960a326750d5838078e36cf38b85af677262`](https://github.com/actions/checkout/commit/11d5960a326750d5838078e36cf38b85af677262) | C06 47194252701 y F17 47366068490 |
| actions/setup-node@v7 | [`8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`](https://github.com/actions/setup-node/commit/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce) | P10.1 51612346872 |
| actions/setup-python@v5 | [`a26af69be951a213d495a4c3e4e4022e16d87065`](https://github.com/actions/setup-python/commit/a26af69be951a213d495a4c3e4e4022e16d87065) | F17 47366068490 |
| actions/upload-artifact@v4 | [`ea165f8d65b6e75b540449e92b4886f43607fa02`](https://github.com/actions/upload-artifact/commit/ea165f8d65b6e75b540449e92b4886f43607fa02) | C06 47194252701 |

El árbol no contiene `.github/workflows/actions.lock` y los tres YAML conservan tags móviles. Según [GitHub Secure use](https://docs.github.com/en/actions/reference/security/secure-use) y [workflow dependency lockfiles](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles), corresponde preferir lockfile de acciones generado por herramienta oficial (incluye transitivas e identidad del repositorio) si la función está disponible en la futura rama autorizada, o SHA completo verificado por referencia con versión en comentario. No fabricar lockfile ni ejecutar extensión en esta fase. No basta pin: revisar código/procedencia y avisos de cada revisión, runtimes y dependencias empacadas; fijar actualizaciones mediante cambios separados, validar regresión y revertir sólo cambios de herramientas si falla. El cambio de revisión de Playwright/browser requiere ensayo separado autorizado; fijar SHA de acción no resuelve la antigüedad del Chromium. No modificar YAML ni configuración del repositorio, no activar políticas de ámbito global.

### 3.4 Permisos (208) y complemento P10.1 histórico

| Workflow | YAML | Evidencia de permisos efectivos del token |
|---|---|---|
| rc1-audit.yml | contents: read; checkout persist-credentials false; sólo push rama auditoría/dispatch con guardia de rama | CI 51612346872 job 159527480472, read contents y metadata; sin otros permisos consignados. |
| rc1-m2-f17.yml | contents: read; checkout persist-credentials false; push rama auditoría condicionado a rutas | [47366068490](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47366068490) job 145156070341, read contents y metadata; YAML exacto al vigente en adfa7d3194b262d05e8ea7eda2a978311b8533ef. |
| rc1-m2-local-launcher.yml | contents: read; checkout persist-credentials false; push rama auditoría condicionado a rutas, retención de paquete | CI 47194252701 job 144567810420, read contents y metadata; YAML exacto al vigente. |

No despliegue, escritura de contenido, PR, packages, id-token o elevación de permisos declarada. Subida de artefacto temporal se realizó con éxito en flujo de permisos mínimos; no necesita ampliarlos. Estos controles limitan el token del job, no equivalen a ausencia de acceso a otros recursos del runner ni garantía de acciones externas confiables, ni verifican las políticas generales del repositorio/organización. No se consultaron ni imprimieron valores secretos. 209 se evaluará separadamente.

**Complemento P10.1 (202–204, no reclasificar por este hallazgo):** log directo F17 CI1 permite precisar la instalación histórica en Windows: CPython 3.12.10, playwright 1.52.0, greenlet 3.5.6, pyee 13.0.1, typing-extensions 4.16.0. No sustituye lock hashado ni inventario de driver Node, Chrome instalado y dependencias OS; las versiones resueltas pueden cambiar en próxima ejecución. Se mantiene P10.1 parcial para 202/203/204 y riesgo documentado.

Siguiente P10.3 (209–210): revisión prudente de secretos, sin imprimir valores ni consultar datos reales, y procedimiento controlado de actualización/regresión. No limpiar historial, credenciales, cachés ni perfiles; no editar recursos funcionales o workflows, activar V3/migración, correlativos, fusión ni publicación. Sin ensayos manuales nuevos, sin instalar dependencias adicionales. Regresión esperada 476 del commit sólo documental, no anticipar conclusión.

## 4. P10.3 — Prevención de exposición y procedimiento de actualización segura

Fecha local 24/12/2026. Corte `ec498c00a1e73a71c57bb08257629d376538f58b`. Regresión directa P10.2 [51617916390](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51617916390), job 159546197410, success, 476/476 (68 lógica + 144 formularios + 264 Playwright). Mantener matriz literal y reservas históricas; sin tocar recursos V2, workflows, credenciales, historial, perfiles ni archivos de uso parroquial.

| Nº | Requisito literal | Estado provisional |
|---|---|---|
| 209 | Impedir la exposición de contraseñas, secretos o información parroquial en el repositorio y en CI. | P — revisión acotada sin exposición real confirmada; no auditoría histórica completa ni garantía universal. |
| 210 | Establecer un procedimiento controlado de actualización y regresión de dependencias. | V documental — procedimiento y gates establecidos; no aplicado, ni implica que las dependencias estén actualizadas/seguras. |

### 4.1 Revisión del árbol y de los registros, sin recuperar ni publicar valores

Árbol recursivo no truncado: 81/81 blobs textuales obtenidos al commit indicado, SHA de API igual al árbol (metadatos; no hash independiente de todos); 16 051 líneas según división por LF. Incluye documentación, fixtures, herramientas, cuatro recursos funcionales y tres YAML; no hay archivos de respaldo JSON/PDOC de usuario, perfil de navegador, .env, contenedores de credenciales o archivos binarios identificados por ruta en ese árbol. Los JSON versionados son inventarios de auditoría. No se abrió archivo personal, Library, almacenamiento habitual ni secretos de repositorio. Se analizaron en memoria seis logs seleccionados (3 267 líneas) de CI principal P9.6, P10.1, P10.2 y auxiliares F17/C06. Nunca se emitieron coincidencias, fragmentos, contraseñas, hashes de posibles secretos ni correos/identidades. El [registro redactado P10.3](revision-exposicion-p103.json) conserva sólo ruta, línea, clase, conteo, reglas y procedencia del árbol/jobs. No se consultó proveedor para comprobar validez de ningún valor.

18 reglas léxicas: 12 de formato fuerte (PEM privado, GitHub, AWS, Google, Slack, Stripe, OpenAI/genérico, npm, PyPI, JWT, URL con credenciales, cabecera de autenticación), 3 de candidatos genéricos (literal asociado a clave, campo con aparente valor, base64 32 bytes con padding) y 3 de datos identificativos (correo, teléfono etiquetado, literal en campo identificativo). Algoritmo reproducible: separar cada texto por LF; por cada línea y cada expresión del JSON (JavaScript regex + flags global), empezar lastIndex=0, contar coincidencias, emitir sólo ruta/línea/clase/conteo; no emitir grupo, valor ni contexto. Cada regla tuvo un control sintético positivo (18/18) y conjunto de negativos de texto informativo, máscara, SHA-256 y URL sin credenciales (0 coincidencias). No indica cobertura real de todos los formatos, secretos cortos o sin contexto, datos embebidos/cifrados, codificados, historial o inferencias. No es análisis de flujo de datos ni servicio de secret scanning de proveedor.

| Clase | Árbol | Logs revisados | Disposición |
|---|---:|---:|---|
| Patrones de formato fuerte | 0 | 0 | Sin coincidencias dentro de esas reglas. |
| Literales asociados a campos de contraseña/secreto | 28 | 0 | 27 en seguridad.spec.cjs y 1 en transaccion-v3.spec.cjs; contexto de fixtures ficticios, sin reproducir literales. |
| Campo con aparente valor sin comillas | 25 | 0 | Inspección de contexto y sintaxis: expresiones, llamadas, referencias y contadores, no literal de credencial. |
| Base64 de 32 bytes con padding | 0 | 0 | No implica ausencia de todas las claves/formatos. |
| Identificación/correo/teléfono | 1 | 0 | Única coincidencia: etiqueta del diccionario de tipo documental en index.html L12; no valor personal. |

54 coincidencias distribuidas en 52 registros línea/regla de 9 archivos; clasificación contextual, no validación de credenciales. Ninguna exposición real confirmada en el alcance. No considerar contraseñas ficticias adecuadas para uso real ni reutilizarlas. Ausencia de coincidencia no equivale a ausencia de secretos, exposiciones previas, datos personales (nombres o texto libre) ni configuración segura universal.

### 4.2 CI, controles existentes y límites

| Ejecución | Job | Evidencia de lectura |
|---|---:|---|
| P9.6 [51611382953](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51611382953) | 159524242155 | 476/476; dos campos enmascarados; sin coincidencias de regla. |
| P10.1 [51612346872](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51612346872) | 159527480472 | 476/476; dos campos enmascarados. |
| P10.2 [51617916390](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51617916390) | 159546197410 | 476/476; dos campos enmascarados. |
| F17 CI1 [47366068490](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47366068490) | 145156070341 | Smoke Windows ficticio, dos campos enmascarados. |
| C06 paquete [47194252701](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47194252701) | 144567810420 | Un campo enmascarado, paquete mínimo 6 ficheros, no archivo real. |
| C06 Windows 8 [47154502875](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/47154502875) | 144424693273 | Un campo enmascarado, preparación y rechazo de alteración. |

10 líneas de campos de autenticación enmascarados por runner no contadas como fuga; no inferir seguridad por la máscara. En los tres YAML no hay referencias explícitas a secrets.* ni bloque env, flags de trace/video/screenshot o publicación de trazas; conservan permisos mínimos y persist-credentials false. Una única subida de artefacto C06, ya no recuperable (206 P). En tres logs principales hay 16 líneas por job con indicador realData=false; no prueba universal de fuente de todos los datos.

El index.html no contiene invocaciones literales a console.log/info/warn/error/debug/trace; no significa que jamás puedan existir errores de navegador, volcados de librería, datos en memoria, HTML/impresión o extensiones. F17-capacidad.py L132/143/146 utiliza getpass, L328–335 captura excepciones y reporta clase y fase, no traza ni valor de formularios. Evidencia anterior F18 ratificada en resultados-dispositivos.md: ausencia observada en consola durante acceso incorrecto y cancelación; alcance limitado a pruebas ficticias del operador. F01 conserva observación de configuración institucional legible en almacenamiento local; no promueve seguridad universal. No repetir F01/F18 ni leer perfil real. Los tests utilizan fixtures y mecanismos de captura de consola/pageerror; logs muestreados no exhiben indicio de trace.zip u otros adjuntos de trazas. No inspección exhaustiva de todos los fallos/artefactos.

**Límites de 209:** no revisar credenciales activas, historial completo/reflogs, otras ramas/repositorios, PR/issues/adjuntos, logs no muestreados, configuración de secretos/secret scanning/push protection ni almacenamiento del titular. La herramienta GitHub permite lectura de los blobs/logs, no la totalidad de configuración sensible; no solicitar acceso a valores. La revisión contextual de código y expresiones no prueba ausencia de datos libres reales ni exfiltración de un action comprometido. Recomendar revisión histórica por responsable, secret scanning/push protection si disponible y revisión de controles de logging/artefactos: [secret scanning](https://docs.github.com/en/code-security/concepts/secret-security/secret-scanning), [uso seguro](https://docs.github.com/en/actions/reference/security/secure-use), [respuesta a filtración](https://docs.github.com/en/code-security/tutorials/remediate-leaked-secrets/remediating-a-leaked-secret). No activar ni modificar ajustes sin autorización; no borrar historial, logs, datos, rotar claves ni publicar las coincidencias. 209 permanece P por esos límites.

### 4.3 Procedimiento (210)

Se establece el [procedimiento de actualización y regresión de dependencias](procedimiento-actualizacion-p103.md): inventario y revisión oficial de avisos, aprobaciones/aislamiento, lock y hashes npm/Python/acciones, verificación de navegador y runtimes, rechazo de deriva, regresión 476 pruebas más auxiliares diferenciales sólo si corresponden, decisión y reversión sin afectar perfil o datos, política de incidentes. La definición documental es verificable; ninguna actualización aplicada. Los riesgos de P10.1/2 no cambian por el procedimiento, incluida antigüedad Chromium, dependencias transitivas y tags de CI. Fuentes oficiales consultadas 24/12/2026: [npm ci](https://docs.npmjs.com/cli/npm-ci/), [pip secure installs](https://pip.pypa.io/en/stable/topics/secure-installs/), [GitHub dependency review](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-review).

Siguiente P10.4 (211–216): auditoría de service worker y caché, alcance, confidencialidad, actualización/obsoletas y pestañas de versiones mixtas. Reusar P9.5 y antecedentes V2. Si se requiere prueba diferencial, exclusivamente perfiles descartables y datos sintéticos, no limpieza de perfiles/cachés reales ni modificación de SW candidato. Sin V3/migración, correlativos, fusión o publicación. No nueva instrucción manual al titular. CI ordinario del commit documental esperado 476 sin anticipar éxito.

## 5. P10.4 — Service Worker, caché, actualizaciones y versiones mixtas

Fecha local 24/12/2026. Corte `881bbca3700d56b386294f591f7e9c1fcd03d1fa`. CI P10.3 [51620314887](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51620314887), job 159554236865: success, 476/476 (68 lógica + 144 formularios + 264 Playwright). Ramas y candidato congelado intactos; se añaden sólo dos ensayos automatizados diferenciales y servidor auxiliar de auditoría. No repetir pruebas de confidencialidad, copias o físicas ya ratificadas; no modificar `sw.js`, `index.html`, manifest, icono, workflows, matriz literal, entorno habitual ni datos reales.

| Nº | Requisito literal | Estado provisional antes de CI diferencial |
|---|---|---|
| 211 | Auditar los recursos almacenados en caché. | V — inventario estático y cuatro rutas observadas en E01/E02/P9.5; contraste de los bytes in situ diferencial aún pendiente. |
| 212 | Impedir el almacenamiento persistente de información confidencial descifrada en la caché de la aplicación. | V en alcance de pruebas E02/P7.1 y P9.5 con fixtures; no prueba de todos los navegadores, recursos o almacenamiento ajeno a Cache Storage. |
| 213 | Revisar el alcance y comportamiento del service worker. | P — revisión estática realizada, falta confirmar el ensayo de subdirectorio y límites; origen completo y entrega efectiva no validados. |
| 214 | Comprobar la actualización segura de recursos. | P — caché fija, invalidación vinculada a modificación del worker, coordinación no acreditada; ensayo diferencial preparado. |
| 215 | Eliminar cachés obsoletas sin eliminar los archivos parroquiales. | P — separación de almacenamiento por API, prefijo de borrado amplio; requiere comprobar efectos de activación en perfil ficticio. |
| 216 | Evaluar los riesgos de pestañas abiertas con versiones anteriores. | P — skipWaiting/claim sin coordinación de recarga en HTML, ensayo preparado; mitigación pendiente antes de promoción. |

### 5.1 Evidencia reutilizada y revisión estática del candidato

El `sw.js` congelado tiene blob Git `877d02af265a08be00c037a1c9096d33be94bc1b`, SHA-256 `8f8e9ae400f6dbfdbff009fdab154094a5c74572e00b7c8b82131fe4d820d9f6` (P10.2). No contiene configuración dinámica, credencial, datos de partidas, escritura de Cache Storage de respuesta de navegación ni manejo de IndexedDB/localStorage. En `index.html` hay un registro `navigator.serviceWorker.register('./sw.js')` y estado de disponibilidad; no se encuentra listener controllerchange/updatefound, coordinación de versión o llamada explícita registration.update. Manifest start_url/scope ./; el alcance efectivo depende del URL/entrega (raíz o subdirectorio), no inferir de las pruebas un alojamiento concreto.

| Mecanismo | Comportamiento del código | Riesgo/limitación |
|---|---|---|
| Install | Nombre fijo `parrodoc-rc1-m2-v2`; `addAll` de ./, ./index.html, ./manifest.webmanifest y ./icon.svg; después skipWaiting. | Sólo cuatro rutas (dos cuerpos HTML equivalentes); sw.js registrado, no precacheado como ruta. No hay huella de contenido, verificación de versión cohérente, staging por versión o validación de tipo de cada respuesta en install. Si cambia sólo index/icon/manifest y no worker, la caché anterior puede persistir. |
| Activate | Lista todas las cachés del origen; elimina nombres con prefijo parrodoc- distintos del actual; luego clients.claim. | No restringe limpieza al ámbito de una instancia/subdirectorio; puede suprimir caché de otra aplicación del mismo origen con ese prefijo. Cache Storage es origen, no aislamiento por path; no borra IndexedDB/Local Storage mediante este código. |
| Fetch: navegación | Sólo GET con URL que comienza por registration.scope; network-first, y si hay error HTTP o red, fallback a `caches.match('./index.html')`. | Fallback usa búsqueda en todo CacheStorage (no caché nombrada), podría enmascarar 404/5xx. No valida revisión del documento recibido en línea ni impide versiones mixtas. |
| Fetch: resto | Caché primero sólo para URL exacta de ASSETS; fallback a fetch sin guardar; otras solicitudes no gestionadas por este worker. | No garantiza ausencia de tráfico de aplicación (219), ni que otras páginas del mismo origen o recursos de navegador no almacenen contenido. No se amplía allowlist. |

Referencias oficiales contrastadas: [MDN Cache.addAll](https://developer.mozilla.org/en-US/docs/Web/API/Cache/addAll) (sobrescritura en la caché), [MDN Clients.claim](https://developer.mozilla.org/en-US/docs/Web/API/Clients/claim), [MDN skipWaiting](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope/skipWaiting), [web.dev ciclo del Service Worker](https://web.dev/articles/service-worker-lifecycle) (worker byte-diferente, ámbito de almacenamiento por origen y riesgo de controlar documento antiguo). Aplican a caracterización del código; no sustituyen ensayo del navegador. Mantener entorno dedicado por origen y no introducir limpieza de producción.

**Evidencia existente confirmada en logs 159554236865:** M2 inventario real de persistencia (seguridad.spec.cjs L332), E02 (L1136), tres P7.1 matrices administrativas (L2120), y P9.5.1 (L3647) aprobadas. E02 recorre cuerpos de 4 respuestas Cache Storage buscando marcadores de partidas, administración, revisiones, expedición, fotos, miniaturas, institución/logo y contraseña de fixture; no encontró marcadores, archivo cifrado íntegro, bloqueo/reapertura. P7.1 contrasta marcadores en caché/copias cifradas. P95_OFFLINE_RASTERS_BACKUPS demuestra 4 recursos, cabecera CSP experimental conservada, recarga offline del shell, reapertura y foto/logo decodificados, dos descargas cifradas y payload inalterado. No realizar copias o ensayos manuales adicionales de esos mismos casos. No se acredita ausencia de datos confidenciales en todos los almacenes: configuración institucional local legible ya documentada, ni aislamiento entre aplicaciones bajo un mismo origen, ni CSP efectiva en producción.

### 5.2 Ensayos estrictamente diferenciales añadidos (resultado pendiente)

`diagnostico-sw-p104.cjs` abre origen loopback efímero, ámbito /p104/, sin acceso a rutas de repositorio no permitidas, datos externos ni redirigir solicitudes a tercero. Reutiliza `verifyP95Resources` (SHA de cuatro blobs). A entrega bytes congelados exactos. B se genera sólo en memoria: meta inerte de identificación en HTML y comentario SVG; trabajo de aplicación/formatos no se altera. El worker B y el de intento fallido difieren del congelado únicamente por comentario inerte para disparar registro de versión (misma lógica, constante de caché y lista ASSETS). No es candidato nuevo ni simulación de cambio de esquema incompatible. Fase fallida devuelve 503 en icono durante instalación. Se registran sólo rutas and estados de servidor local, no payloads. Los ensayos se agregan al final de seguridad.spec.cjs; nuevo total previsto 478 (68+144+266).

| Caso | Comprobaciones diferenciales y resultado esperado (NO acreditar hasta CI) |
|---|---|
| P104_SCOPE | Comparar los SHA-256 de los cuatro cuerpos realmente recuperados de Cache Storage con bytes exactos de A en subdirectorio. Probar GET no asset, POST local de prueba, ruta fuera de scope y 404 no navegación, verificar ausencia de caché dinámica. Navegación 404 bajo scope devuelve shell 200 (caracterización). Página fuera del scope no controlada pero comparte namespace de cachés del mismo origen. Ningún dato personal. |
| P104_UPDATE | Sembrar una partida/foto ficticias en V2 y resumen hash de persistencia (DBs/entries y localStorage, excluye cachés). Servir B sin cambiar worker: B online, A offline. Intento de instalar worker alterado sólo por comentario con fallo de icono; verificar cache A exacta, controlador anterior, sentinelas y almacenamiento intactos. Completar instalación B: mismo nombre cache con bytes B, pestaña A mantiene documento con controlador nuevo, caché obsoleta y otra del mismo prefijo eliminadas, ajena preservada. Recargar segunda pestaña offline B; desbloquear y verificar partida/foto exactas y hash de persistencia inalterado. Es caracterización de limitaciones, no prueba de seguridad de una actualización incompatible. |

No instalar dependencias nuevas por esta intervención. Comprobación de sintaxis local `node --check` del auxiliar y del spec completo: ambas exit 0; Playwright no disponible localmente y no se ejecutaron aquí casos de navegador. El CI ordinario ya tiene Playwright fijado y spec explícito, ejecutará ambos ensayos. Si falla un aserto por discrepancia real, registrar limitación; si error de harness, corregir sólo auditoría sin debilitar asertos y revalidar. No inferir resultado antes de consultar logs P104_SCOPE/P104_UPDATE.

### 5.3 Condiciones para una futura actualización segura (no aplicar ahora)

- Proponer cachés por versión/huella e identidad de instancia (origen/ámbito), staging de todos los recursos estáticos antes de activar y cotejar manifest/versión/huellas; fallback sólo al shell de la revisión validada. Ante fallo preservar versión previa y mostrar actualización pendiente sin eliminar almacenamiento parroquial. No sobreescribir caché activa antes de validar compatibilidad. Revisión de CSP/seguridad de entrega separada.
- Definir coordinación de clientes: detectar controllerchange/updatefound, avisar, bloquear nuevas operaciones sensibles al cambiar versión, finalizar/cancelar de forma segura y limpiar memoria mediante mecanismos existentes, recarga dirigida sólo cuando no haya cambios sin archivar; conservar respaldo preventivo autorizado si procede. Evitar activación automática incompatible con pestañas antiguas o archivo cifrado. Evaluar en pruebas futuras cambio de versiones y esquemas sólo cuando se autorice candidato. No disparar recarga destructiva por defecto.
- Limitar limpieza por identidad de aplicación/ámbito y revisión verificada; no borrar otras cachés con mero prefijo genérico ni llamar indexedDB.deleteDatabase/localStorage.clear. No limpiar caché o perfil real ahora; no promover; mantener 214–216 parciales hasta remediación autorizada y pruebas pertinentes.

Siguiente: comprobar CI P10.4 antes de P10.5 (217–220). Aprovechar evidencia offline ya aprobada y únicamente pruebas diferenciales faltantes. Sin correlativos, activación de migración, fusión, publicación, operación real ni instrucciones manuales para titular.

### 5.4 P10.4 — rectificación del laboratorio tras CI 441 (24/12/2026)

[CI 51622359056](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51622359056), commit `7c34bc0a2df8cbad7ec9cf00affabf21434f240f`, job 159561090440: failure, 476/478 (68+144+264 Playwright aprobadas; 2 Playwright nuevas fallidas). P10.4.1/2 se detuvieron en `P104 fixture insertion guard` de diagnostico-sw-p104.cjs L13, antes de iniciar el servidor o realizar las comprobaciones SW. El V2 congelado utiliza head/body implícitos (no contiene cierre literal </head>); el guard del auxiliar asumía ese cierre. No atribuir el fallo a V2 ni acreditar los ensayos pendientes; la evidencia previa 476/476 se conserva.

Rectificación exclusiva de auxiliar/documentación: localizar el único cierre literal </title> del candidato verificado, insertar el marcador meta inerte inmediatamente después, aún en contexto de head del parser; trabajar con buffers sin recodificar el documento, comprobar unicidad y que al retirar exactamente el marcador se recompone byte por byte el original. No cambiar los cuatro recursos congelados, lógica del SW, parámetros de sus pruebas, asertos, suite anterior ni workflows. Los modos assets/bad/B conservan el significado de P10.4.

Validación local adicional con recursos exactos obtenidos de GitHub en base64, hashes comprobados por verifyP95Resources y servidor Node aislado: node --check exitoso; **34/34 controles del servidor auxiliar** satisfactorios (bytes A, marcador único y reversibilidad de B, worker sin cambio en assets, error 503 simulado en bad, workers diferenciados sólo por comentario, hashes esperados B, rutas permitidas y rechazo de ruta de repositorio). No es ejecución Chromium ni se suma a 478. Se comprobó que en el entorno local no hay ejecutable Chromium disponible para Playwright, así que las dos pruebas del navegador deben todavía pasar el CI ordinario. Sin instalar dependencias, usar perfiles reales, corresponder datos reales, repetir ensayos físicos o debilitar verificaciones. Se mantienen los estados provisionales de 211–216 hasta revisar logs. Se espera 478/478, sin anticipar conclusión. P10.5 permanece pendiente.

### 5.5 P10.4 — rectificación del aislamiento de transporte tras CI 442 (24/12/2026)

[CI 51624282088](https://github.com/pbrojsayes-sketch/Parrodoc/actions/runs/51624282088), commit `541c00def2101c7bde835a36e69340f07f866a2f`, job 159567551245: failure, **477/478** (68 lógica + 144 formularios + 265 Playwright). Las 476 comprobaciones anteriores mantienen éxito. P104_SCOPE PASS: 4 cuerpos precacheados con SHA-256 exacto, scope /p104/, GET/POST de probe en red no cacheados, 404 no navegación, navegación 404 devuelta como shell 200, página exterior no controlada, namespace de Cache Storage visible desde otra ruta del mismo origen, sin caché dinámica. Evidencia específica confirma alcance del worker para subdirectorio y naturaleza de origen de la caché; 211/212 V en alcance ya probado, 213 V para revisión de código y ámbito experimental observado, sin acreditar configuración de entrega real u origen compartido. 214–216 permanecen P.

P104_UPDATE FAIL en seguridad.spec.cjs L3819: al recargar tras context.setOffline(true), respuesta fromServiceWorker=true y marcador B, esperábamos A. Antes de ese punto pasaron la apertura B online, controlador antiguo inalterado y SHA-256 de caché A. El hecho observado **no demuestra desconexión del fetch interno del worker ni corrupción de caché**: respuesta intermediada por SW no equivale a respuesta procedente de Cache Storage; el ensayo anterior no cortaba el servidor ni comprobaba su disponibilidad. No atribuir causa interna definitiva ni invertir aserto para aceptar B. Las etapas posteriores (instalación fallida, nueva activación, limpieza y conservación final) no se ejecutaron; no acreditarlas.

Rectificación sólo de auditoría: se añadió control reversible `setDisconnected` en el servidor privado que interrumpe conexiones existentes y destruye las nuevas antes de enviar respuesta. `proveDisconnected` abre una conexión HTTP fresca sin reutilizar socket y exige solicitud registrada por el propio servidor en estado de corte y error de transporte, no sólo una señal del navegador. Aplicarlo en ambos puntos offline A/B, además de context.setOffline(true), verificar navigator.onLine=false y mantener asertos originales de fromServiceWorker, revisión, caché e integridad. Restaurar transporte antes de update/instalación y al finalizar. Se conserva prueba diferenciada de 503 de instalación y no se modifica lógica de V2/SW, asertos previos, workflows ni datos habituales. No equiparar este corte en loopback con una nueva medición física.

Verificación local con cuatro blobs exactos, origen descartable, Node y sockets nuevos: `node --check` ambos archivos exit 0, **35/35 controles de servidor** (hashes A/B, marcador, worker sin cambio, 503 de instalación, corte comprobable en ambas fases, reapertura tras corte, ruta ajena no servida). Sin ejecución local de Chromium; no sumar estos controles al total de CI. El siguiente CI ejecutará 478; comprobar evidencias P104_SCOPE y P104_UPDATE antes de P10.5. No tocar archivo o perfil real, no restablecer cachés existentes, no fusionar/publicar/activar migración ni crear correlativos.
