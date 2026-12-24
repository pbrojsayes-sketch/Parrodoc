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
